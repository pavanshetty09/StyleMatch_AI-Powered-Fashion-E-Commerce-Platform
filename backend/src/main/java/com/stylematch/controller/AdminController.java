package com.stylematch.controller;

import com.stylematch.dto.ApiResponse;
import com.stylematch.entity.Order;
import com.stylematch.entity.Product;
import com.stylematch.entity.User;
import com.stylematch.repository.OrderRepository;
import com.stylematch.repository.ProductRepository;
import com.stylematch.repository.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin Panel", description = "Administration Analytics and Store Management")
public class AdminController {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/dashboard")
    @Operation(summary = "Get high-level admin metrics and revenue overview")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboard() {
        long totalOrders = orderRepository.count();
        long totalProducts = productRepository.count();
        long totalUsers = userRepository.count();
        BigDecimal totalRevenue = orderRepository.calculateTotalRevenue();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalOrders", totalOrders);
        stats.put("totalProducts", totalProducts);
        stats.put("totalCustomers", totalUsers);
        stats.put("totalRevenue", totalRevenue);
        stats.put("pendingOrders", orderRepository.countByOrderStatus("PENDING"));
        stats.put("recentOrders", orderRepository.findAll(PageRequest.of(0, 5, Sort.by("createdAt").descending())).getContent());

        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @GetMapping("/orders")
    @Operation(summary = "List all customer orders across store")
    public ResponseEntity<ApiResponse<List<Order>>> getAllOrders() {
        return ResponseEntity.ok(ApiResponse.success(
                orderRepository.findAll(Sort.by("createdAt").descending())
        ));
    }

    @PutMapping("/orders/{orderId}/status")
    @Operation(summary = "Update order fulfillment status")
    public ResponseEntity<ApiResponse<Order>> updateOrderStatus(
            @PathVariable Long orderId,
            @RequestBody Map<String, String> body
    ) {
        String newStatus = body.get("status");
        Order order = orderRepository.findById(orderId).orElseThrow();
        order.setOrderStatus(newStatus);
        return ResponseEntity.ok(ApiResponse.success("Order status updated", orderRepository.save(order)));
    }

    @GetMapping("/users")
    @Operation(summary = "List all registered accounts")
    public ResponseEntity<ApiResponse<List<User>>> getUsers() {
        return ResponseEntity.ok(ApiResponse.success(userRepository.findAll()));
    }
}
