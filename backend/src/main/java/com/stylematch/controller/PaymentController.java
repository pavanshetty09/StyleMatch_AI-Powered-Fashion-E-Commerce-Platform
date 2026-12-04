package com.stylematch.controller;

import com.stylematch.dto.ApiResponse;
import com.stylematch.dto.PaymentVerifyRequest;
import com.stylematch.entity.Order;
import com.stylematch.entity.Payment;
import com.stylematch.entity.Refund;
import com.stylematch.exception.BadRequestException;
import com.stylematch.payment.RazorpayService;
import com.stylematch.repository.OrderRepository;
import com.stylematch.repository.PaymentRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.json.JSONObject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@Tag(name = "Payments", description = "Razorpay Payment Processing, Verification, and Webhooks")
public class PaymentController {

    private static final Logger log = LoggerFactory.getLogger(PaymentController.class);

    @Autowired
    private RazorpayService razorpayService;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private OrderRepository orderRepository;

    @PostMapping("/create-order")
    @Transactional
    @Operation(summary = "Create Razorpay Order for checkout")
    public ResponseEntity<ApiResponse<Payment>> createOrder(
            Authentication authentication,
            @RequestBody Map<String, Long> request
    ) {
        Long orderId = request.get("orderId");
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new BadRequestException("Order not found: " + orderId));

        if (!order.getUser().getEmail().equals(authentication.getName())) {
            throw new BadRequestException("Order does not belong to the current user");
        }

        Payment payment = razorpayService.createRazorpayOrder(order);
        return ResponseEntity.ok(ApiResponse.success("Razorpay order created", payment));
    }

    @PostMapping("/verify")
    @Transactional
    @Operation(summary = "Verify Razorpay payment signature after customer pays")
    public ResponseEntity<ApiResponse<Map<String, Object>>> verifyPayment(
            Authentication authentication,
            @Valid @RequestBody PaymentVerifyRequest request
    ) {
        Order order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new BadRequestException("Order not found: " + request.getOrderId()));

        if (!order.getUser().getEmail().equals(authentication.getName())) {
            throw new BadRequestException("Order ownership mismatch");
        }

        // Idempotency check: prevent duplicate verification
        if ("PAID".equals(order.getPaymentStatus())) {
            return ResponseEntity.ok(ApiResponse.success("Payment already processed and verified", Map.of(
                    "status", "PAID",
                    "orderNumber", order.getOrderNumber()
            )));
        }

        // Server-side HMAC SHA256 Signature Verification
        boolean isValid = razorpayService.verifySignature(
                request.getRazorpayOrderId(),
                request.getRazorpayPaymentId(),
                request.getRazorpaySignature()
        );

        if (!isValid) {
            log.warn("Payment signature verification failed for Order {}", order.getOrderNumber());
            throw new BadRequestException("Invalid payment signature verification failed");
        }

        // Update payment and order records
        Payment payment = paymentRepository.findByOrderId(order.getId())
                .orElseGet(() -> {
                    Payment p = new Payment();
                    p.setOrder(order);
                    p.setUser(order.getUser());
                    p.setAmount(order.getTotalAmount());
                    return p;
                });

        payment.setRazorpayOrderId(request.getRazorpayOrderId());
        payment.setRazorpayPaymentId(request.getRazorpayPaymentId());
        payment.setRazorpaySignature(request.getRazorpaySignature());
        payment.setStatus("CAPTURED");
        paymentRepository.save(payment);

        order.setPaymentStatus("PAID");
        order.setOrderStatus("CONFIRMED");
        orderRepository.save(order);

        log.info("Payment verified successfully for Order {}", order.getOrderNumber());
        return ResponseEntity.ok(ApiResponse.success("Payment verified successfully", Map.of(
                "status", "PAID",
                "paymentId", request.getRazorpayPaymentId(),
                "orderNumber", order.getOrderNumber()
        )));
    }

    @PostMapping("/webhook")
    @Operation(summary = "Razorpay Webhook receiver for background payment events")
    public ResponseEntity<String> handleWebhook(
            @RequestHeader(value = "X-Razorpay-Signature", required = false) String signature,
            @RequestBody String rawPayload
    ) {
        log.info("Received Razorpay Webhook event");

        if (!razorpayService.verifyWebhookSignature(rawPayload, signature)) {
            log.warn("Webhook signature is missing or invalid");
            return ResponseEntity.badRequest().body("Signature verification failed");
        }

        try {
            JSONObject event = new JSONObject(rawPayload);
            String eventType = event.optString("event");

            if ("payment.captured".equals(eventType)) {
                JSONObject payload = event.getJSONObject("payload").getJSONObject("payment").getJSONObject("entity");
                String rzpPaymentId = payload.optString("id");
                String rzpOrderId = payload.optString("order_id");

                paymentRepository.findByRazorpayOrderId(rzpOrderId).ifPresent(payment -> {
                    payment.setRazorpayPaymentId(rzpPaymentId);
                    payment.setStatus("CAPTURED");
                    paymentRepository.save(payment);

                    Order order = payment.getOrder();
                    if (order != null) {
                        order.setPaymentStatus("PAID");
                        order.setOrderStatus("CONFIRMED");
                        orderRepository.save(order);
                    }
                });
            } else if ("payment.failed".equals(eventType)) {
                JSONObject payload = event.getJSONObject("payload").getJSONObject("payment").getJSONObject("entity");
                String rzpOrderId = payload.optString("order_id");
                String errorDescription = payload.optString("error_description");

                paymentRepository.findByRazorpayOrderId(rzpOrderId).ifPresent(payment -> {
                    payment.setStatus("FAILED");
                    payment.setErrorDescription(errorDescription);
                    paymentRepository.save(payment);
                });
            }

            return ResponseEntity.ok("OK");
        } catch (Exception e) {
            log.error("Webhook processing error", e);
            return ResponseEntity.ok("Handled with error");
        }
    }

    @GetMapping("/{orderId}")
    @Transactional(readOnly = true)
    @Operation(summary = "Get payment status for an order")
    public ResponseEntity<ApiResponse<Payment>> getPaymentStatus(
            Authentication authentication,
            @PathVariable Long orderId
    ) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new BadRequestException("Order not found: " + orderId));

        if (!order.getUser().getEmail().equals(authentication.getName())) {
            throw new BadRequestException("Order ownership mismatch");
        }

        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new BadRequestException("Payment not found for order: " + orderId));

        return ResponseEntity.ok(ApiResponse.success(payment));
    }

    @PostMapping("/refund")
    @Operation(summary = "Request order refund (Admin)")
    public ResponseEntity<ApiResponse<Refund>> requestRefund(
            @RequestBody Map<String, Object> request
    ) {
        Long orderId = Long.valueOf(request.get("orderId").toString());
        BigDecimal amount = new BigDecimal(request.get("amount").toString());
        String reason = (String) request.getOrDefault("reason", "Customer requested cancellation");

        Refund refund = razorpayService.processRefund(orderId, amount, reason);
        return ResponseEntity.ok(ApiResponse.success("Refund processed successfully", refund));
    }
}
