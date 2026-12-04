package com.stylematch.service;

import com.stylematch.dto.CheckoutRequest;
import com.stylematch.entity.*;
import com.stylematch.exception.BadRequestException;
import com.stylematch.exception.ResourceNotFoundException;
import com.stylematch.payment.RazorpayService;
import com.stylematch.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.UUID;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserAddressRepository addressRepository;

    @Autowired
    private CouponRepository couponRepository;

    @Autowired
    private RazorpayService razorpayService;

    @Transactional
    public Order createOrder(String userEmail, CheckoutRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        Cart cart = cartRepository.findByUserId(user.getId())
                .orElseThrow(() -> new BadRequestException("Shopping cart is empty"));

        if (cart.getItems().isEmpty()) {
            throw new BadRequestException("Cannot create order from an empty cart");
        }

        // Handle shipping address
        UserAddress address = null;
        if (request.getAddressId() != null) {
            address = addressRepository.findById(request.getAddressId())
                    .orElseThrow(() -> new BadRequestException("Address not found: " + request.getAddressId()));
        } else if (request.getStreetAddress() != null) {
            address = new UserAddress();
            address.setUser(user);
            address.setFullName(request.getFullName() != null ? request.getFullName() : user.getFullName());
            address.setPhone(request.getPhone() != null ? request.getPhone() : "9999999999");
            address.setStreetAddress(request.getStreetAddress());
            address.setCity(request.getCity());
            address.setState(request.getState());
            address.setPostalCode(request.getPostalCode());
            address.setIsDefault(true);
            address = addressRepository.save(address);
        } else {
            address = addressRepository.findByUserIdAndIsDefaultTrue(user.getId()).orElse(null);
        }

        // Calculate Subtotal strictly on backend
        BigDecimal subtotal = BigDecimal.ZERO;
        for (CartItem item : cart.getItems()) {
            BigDecimal itemTotal = item.getPriceAtAddition().multiply(BigDecimal.valueOf(item.getQuantity()));
            subtotal = subtotal.add(itemTotal);
        }

        // Apply discount coupon if present
        BigDecimal discount = BigDecimal.ZERO;
        String couponCode = null;
        if (request.getCouponCode() != null && !request.getCouponCode().isBlank()) {
            Coupon coupon = couponRepository.findByCodeIgnoreCaseAndIsActiveTrue(request.getCouponCode().trim())
                    .orElseThrow(() -> new BadRequestException("Invalid or inactive coupon code"));
            if (coupon.isValidForAmount(subtotal)) {
                discount = coupon.calculateDiscount(subtotal);
                couponCode = coupon.getCode();
                coupon.setTimesUsed(coupon.getTimesUsed() + 1);
                couponRepository.save(coupon);
            }
        }

        // Shipping fee (Free over 1999)
        BigDecimal shippingFee = subtotal.compareTo(new BigDecimal("1999.00")) >= 0 ? BigDecimal.ZERO : new BigDecimal("99.00");
        BigDecimal totalAmount = subtotal.subtract(discount).add(shippingFee);

        Order order = new Order();
        order.setOrderNumber("SM-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 4).toUpperCase());
        order.setUser(user);
        order.setShippingAddress(address);
        order.setSubtotal(subtotal);
        order.setDiscountAmount(discount);
        order.setShippingFee(shippingFee);
        order.setTotalAmount(totalAmount);
        order.setOrderStatus("PENDING");
        order.setPaymentStatus("PENDING");
        order.setPaymentMethod(request.getPaymentMethod());
        order.setCouponCode(couponCode);
        order.setNotes(request.getNotes());

        Order savedOrder = orderRepository.save(order);

        // Convert cart items to order items
        for (CartItem item : cart.getItems()) {
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(savedOrder);
            orderItem.setProduct(item.getProduct());
            orderItem.setVariantId(item.getVariant() != null ? item.getVariant().getId() : null);
            orderItem.setSeller(item.getProduct().getSeller());
            orderItem.setProductTitle(item.getProduct().getTitle());
            orderItem.setProductImage(item.getProduct().getPrimaryImageUrl());
            orderItem.setSize(item.getSize());
            orderItem.setColor(item.getColor());
            orderItem.setUnitPrice(item.getPriceAtAddition());
            orderItem.setQuantity(item.getQuantity());
            orderItem.setSubtotal(item.getPriceAtAddition().multiply(BigDecimal.valueOf(item.getQuantity())));
            orderItemRepository.save(orderItem);
            savedOrder.getItems().add(orderItem);
        }

        // If Razorpay, initialize Razorpay Payment record
        if ("RAZORPAY".equalsIgnoreCase(request.getPaymentMethod())) {
            Payment payment = razorpayService.createRazorpayOrder(savedOrder);
            savedOrder.setPayment(payment);
        }

        // Clear user cart
        cartItemRepository.deleteByCartId(cart.getId());
        cart.getItems().clear();

        return savedOrder;
    }
}
