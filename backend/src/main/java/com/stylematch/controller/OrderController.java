package com.stylematch.controller;

import com.stylematch.dto.ApiResponse;
import com.stylematch.dto.CheckoutRequest;
import com.stylematch.entity.Order;
import com.stylematch.entity.User;
import com.stylematch.exception.BadRequestException;
import com.stylematch.repository.OrderRepository;
import com.stylematch.repository.UserRepository;
import com.stylematch.service.OrderService;
import com.stylematch.service.EmailService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@Tag(name = "Orders", description = "Order Creation and Tracking Endpoints")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailService emailService;

    @PostMapping
    @Operation(summary = "Create new order from active shopping cart")
    public ResponseEntity<ApiResponse<Order>> createOrder(
            Authentication authentication,
            @Valid @RequestBody CheckoutRequest request
    ) {
        Order order = orderService.createOrder(authentication.getName(), request);
        emailService.sendOrderConfirmation(authentication.getName(), order);
        return ResponseEntity.ok(ApiResponse.success("Order created successfully", order));
    }

    @GetMapping
    @Transactional(readOnly = true)
    @Operation(summary = "Get current user orders")
    public ResponseEntity<ApiResponse<List<Order>>> getUserOrders(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new BadRequestException("User not found"));
        return ResponseEntity.ok(ApiResponse.success(
                orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
        ));
    }

    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    @Operation(summary = "Get order details by ID")
    public ResponseEntity<ApiResponse<Order>> getOrderById(
            Authentication authentication,
            @PathVariable Long id
    ) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Order not found with id: " + id));

        if (!order.getUser().getEmail().equals(authentication.getName())) {
            throw new BadRequestException("Order does not belong to the authenticated user");
        }

        return ResponseEntity.ok(ApiResponse.success(order));
    }
}
