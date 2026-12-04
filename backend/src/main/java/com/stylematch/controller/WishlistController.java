package com.stylematch.controller;

import com.stylematch.dto.ApiResponse;
import com.stylematch.entity.Product;
import com.stylematch.entity.User;
import com.stylematch.entity.Wishlist;
import com.stylematch.entity.WishlistItem;
import com.stylematch.exception.ResourceNotFoundException;
import com.stylematch.repository.ProductRepository;
import com.stylematch.repository.UserRepository;
import com.stylematch.repository.WishlistItemRepository;
import com.stylematch.repository.WishlistRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
@Tag(name = "Wishlist", description = "User Wishlist Management Endpoints")
public class WishlistController {

    @Autowired
    private WishlistRepository wishlistRepository;

    @Autowired
    private WishlistItemRepository wishlistItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    @Operation(summary = "Get current user wishlist")
    @Transactional
    public ResponseEntity<ApiResponse<Wishlist>> getWishlist(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Wishlist wishlist = wishlistRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    Wishlist w = new Wishlist();
                    w.setUser(user);
                    return wishlistRepository.save(w);
                });
        return ResponseEntity.ok(ApiResponse.success(wishlist));
    }

    @PostMapping("/{productId}")
    @Operation(summary = "Add product to wishlist")
    @Transactional
    public ResponseEntity<ApiResponse<Wishlist>> addToWishlist(
            Authentication authentication,
            @PathVariable Long productId
    ) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Wishlist wishlist = wishlistRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    Wishlist w = new Wishlist();
                    w.setUser(user);
                    return wishlistRepository.save(w);
                });

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + productId));

        if (wishlistItemRepository.findByWishlistIdAndProductId(wishlist.getId(), productId).isEmpty()) {
            WishlistItem item = new WishlistItem(wishlist, product);
            wishlistItemRepository.save(item);
            wishlist.getItems().add(item);
        }

        return ResponseEntity.ok(ApiResponse.success("Added to wishlist", wishlist));
    }

    @DeleteMapping("/{productId}")
    @Operation(summary = "Remove product from wishlist")
    @Transactional
    public ResponseEntity<ApiResponse<String>> removeFromWishlist(
            Authentication authentication,
            @PathVariable Long productId
    ) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Wishlist wishlist = wishlistRepository.findByUserId(user.getId()).orElse(null);
        if (wishlist != null) {
            wishlistItemRepository.deleteByWishlistIdAndProductId(wishlist.getId(), productId);
        }
        return ResponseEntity.ok(ApiResponse.success("Removed from wishlist", null));
    }
}
