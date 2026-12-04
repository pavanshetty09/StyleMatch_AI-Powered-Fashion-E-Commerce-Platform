package com.stylematch.controller;

import com.stylematch.dto.ApiResponse;
import com.stylematch.entity.Order;
import com.stylematch.entity.Product;
import com.stylematch.entity.SellerProfile;
import com.stylematch.entity.User;
import com.stylematch.exception.BadRequestException;
import com.stylematch.repository.OrderItemRepository;
import com.stylematch.repository.OrderRepository;
import com.stylematch.repository.ProductRepository;
import com.stylematch.repository.SellerProfileRepository;
import com.stylematch.repository.UserRepository;
import com.stylematch.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/seller")
@PreAuthorize("hasAnyRole('SELLER', 'ADMIN')")
@Tag(name = "Seller Dashboard", description = "Seller Storefront, Products, and Orders Scoped to Seller")
public class SellerController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SellerProfileRepository sellerProfileRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private ProductService productService;

    private SellerProfile getAuthenticatedSeller(String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        return sellerProfileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new BadRequestException("Seller profile not found for user: " + email));
    }

    @GetMapping("/profile")
    @Operation(summary = "Get current seller profile & storefront")
    public ResponseEntity<ApiResponse<SellerProfile>> getProfile(Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success(getAuthenticatedSeller(authentication.getName())));
    }

    @PutMapping("/profile")
    @Operation(summary = "Update seller storefront details")
    public ResponseEntity<ApiResponse<SellerProfile>> updateProfile(
            Authentication authentication,
            @RequestBody SellerProfile updated
    ) {
        SellerProfile current = getAuthenticatedSeller(authentication.getName());
        current.setStoreName(updated.getStoreName());
        current.setStoreDescription(updated.getStoreDescription());
        current.setBusinessPhone(updated.getBusinessPhone());
        current.setLogoUrl(updated.getLogoUrl());
        current.setBannerUrl(updated.getBannerUrl());
        return ResponseEntity.ok(ApiResponse.success("Storefront updated", sellerProfileRepository.save(current)));
    }

    @GetMapping("/dashboard")
    @Operation(summary = "Seller revenue overview and item analytics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSellerDashboard(Authentication authentication) {
        SellerProfile seller = getAuthenticatedSeller(authentication.getName());
        List<Product> products = productRepository.findBySellerId(seller.getId());
        List<Order> orders = orderRepository.findBySellerId(seller.getId());

        BigDecimal totalSales = orders.stream()
                .filter(o -> "PAID".equals(o.getPaymentStatus()))
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalProducts", products.size());
        stats.put("totalOrders", orders.size());
        stats.put("totalRevenue", totalSales);
        stats.put("recentOrders", orders.stream().limit(5).toList());

        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @GetMapping("/products")
    @Operation(summary = "List products owned by the authenticated seller")
    public ResponseEntity<ApiResponse<Page<Product>>> getSellerProducts(
            Authentication authentication,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        SellerProfile seller = getAuthenticatedSeller(authentication.getName());
        return ResponseEntity.ok(ApiResponse.success(
                productRepository.findBySellerId(seller.getId(), PageRequest.of(page, size))
        ));
    }

    @PostMapping("/products")
    @Operation(summary = "Add new product to seller inventory")
    public ResponseEntity<ApiResponse<Product>> addProduct(
            Authentication authentication,
            @RequestBody Product product
    ) {
        SellerProfile seller = getAuthenticatedSeller(authentication.getName());
        product.setSeller(seller);
        Product saved = productService.createProduct(product);
        return ResponseEntity.ok(ApiResponse.success("Product published", saved));
    }

    @GetMapping("/orders")
    @Operation(summary = "Get orders containing seller items")
    public ResponseEntity<ApiResponse<List<Order>>> getSellerOrders(Authentication authentication) {
        SellerProfile seller = getAuthenticatedSeller(authentication.getName());
        return ResponseEntity.ok(ApiResponse.success(orderRepository.findBySellerId(seller.getId())));
    }
}
