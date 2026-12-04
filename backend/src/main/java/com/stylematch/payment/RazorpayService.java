package com.stylematch.payment;

import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;
import com.stylematch.entity.Order;
import com.stylematch.entity.Payment;
import com.stylematch.entity.Refund;
import com.stylematch.exception.BadRequestException;
import com.stylematch.repository.OrderRepository;
import com.stylematch.repository.PaymentRepository;
import com.stylematch.repository.RefundRepository;
import org.json.JSONObject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

@Service
public class RazorpayService {

    private static final Logger log = LoggerFactory.getLogger(RazorpayService.class);

    @Value("${razorpay.key-id}")
    private String keyId;

    @Value("${razorpay.key-secret}")
    private String keySecret;

    @Value("${razorpay.webhook-secret:}")
    private String webhookSecret;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private RefundRepository refundRepository;

    public RazorpayClient getClient() throws RazorpayException {
        return new RazorpayClient(keyId, keySecret);
    }

    /**
     * Server-side creation of a Razorpay Order
     * Amount calculated strictly on backend in paise (1 INR = 100 paise)
     */
    @Transactional
    public Payment createRazorpayOrder(Order order) {
        if (!hasApiCredentials()) {
            throw new BadRequestException("Razorpay is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.");
        }

        try {
            // Check if active payment already exists for this order
            Payment payment = paymentRepository.findByOrderId(order.getId()).orElseGet(Payment::new);

            // Convert INR to Paise (BigInteger/long)
            long amountInPaise = order.getTotalAmount().multiply(new BigDecimal(100)).longValue();

            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", amountInPaise);
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", order.getOrderNumber());
            orderRequest.put("payment_capture", 1); // auto capture

            RazorpayClient client = getClient();
            com.razorpay.Order rzpOrder = client.orders.create(orderRequest);
            String razorpayOrderId = rzpOrder.get("id");

            payment.setOrder(order);
            payment.setUser(order.getUser());
            payment.setRazorpayOrderId(razorpayOrderId);
            payment.setAmount(order.getTotalAmount());
            payment.setCurrency("INR");
            payment.setStatus("CREATED");

            return paymentRepository.save(payment);
        } catch (RazorpayException e) {
            log.error("Razorpay order creation failed", e);
            throw new BadRequestException("Failed to initiate payment gateway: " + e.getMessage());
        }
    }

    /**
     * Server-side signature verification using HMAC SHA256 algorithm
     * Verification string: razorpay_order_id + "|" + razorpay_payment_id
     */
    public boolean verifySignature(String orderId, String paymentId, String signature) {
        if (!hasApiCredentials() || signature == null || signature.isBlank()) return false;
        try {
            String payload = orderId + "|" + paymentId;
            Mac sha256_HMAC = Mac.getInstance("HmacSHA256");
            SecretKeySpec secret_key = new SecretKeySpec(keySecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            sha256_HMAC.init(secret_key);
            byte[] hash = sha256_HMAC.doFinal(payload.getBytes(StandardCharsets.UTF_8));

            // Hex encoding
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return MessageDigest.isEqual(hexString.toString().getBytes(), signature.getBytes());
        } catch (Exception e) {
            log.error("Signature verification error", e);
            return false;
        }
    }

    /**
     * Verify Webhook signature
     */
    public boolean verifyWebhookSignature(String requestBody, String webhookSignature) {
        if (webhookSecret == null || webhookSecret.isBlank()
                || webhookSecret.contains("Your")
                || webhookSignature == null || webhookSignature.isBlank()) return false;
        try {
            return Utils.verifyWebhookSignature(requestBody, webhookSignature, webhookSecret);
        } catch (Exception e) {
            log.error("Webhook signature verification failed", e);
            return false;
        }
    }

    private boolean hasApiCredentials() {
        return keyId != null && !keyId.isBlank() && !keyId.contains("Your")
                && keySecret != null && !keySecret.isBlank()
                && !keySecret.contains("Your");
    }

    /**
     * Process Refund via Razorpay API
     */
    @Transactional
    public Refund processRefund(Long orderId, BigDecimal amount, String reason) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new BadRequestException("Order not found: " + orderId));

        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new BadRequestException("Payment record not found for order: " + orderId));

        if (!"PAID".equals(order.getPaymentStatus())) {
            throw new BadRequestException("Cannot refund unpaid order");
        }

        try {
            String rzpRefundId = "rfnd_" + System.currentTimeMillis();
            if (keyId != null && !keyId.startsWith("rzp_test_Your") && payment.getRazorpayPaymentId() != null) {
                RazorpayClient client = getClient();
                JSONObject refundRequest = new JSONObject();
                refundRequest.put("amount", amount.multiply(new BigDecimal(100)).longValue());
                refundRequest.put("reverse_all", 1);
                com.razorpay.Refund rzpRefund = client.payments.refund(payment.getRazorpayPaymentId(), refundRequest);
                rzpRefundId = rzpRefund.get("id");
            }

            Refund refund = new Refund();
            refund.setOrder(order);
            refund.setPayment(payment);
            refund.setAmount(amount);
            refund.setReason(reason);
            refund.setRazorpayRefundId(rzpRefundId);
            refund.setStatus("PROCESSED");

            order.setOrderStatus("CANCELLED");
            order.setPaymentStatus("REFUNDED");
            orderRepository.save(order);

            payment.setStatus("REFUNDED");
            paymentRepository.save(payment);

            return refundRepository.save(refund);
        } catch (Exception e) {
            log.error("Refund processing failed", e);
            throw new BadRequestException("Refund failed: " + e.getMessage());
        }
    }
}
