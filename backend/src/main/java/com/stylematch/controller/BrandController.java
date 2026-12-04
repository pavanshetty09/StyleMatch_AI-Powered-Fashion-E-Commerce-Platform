package com.stylematch.controller;

import com.stylematch.dto.ApiResponse;
import com.stylematch.entity.Brand;
import com.stylematch.repository.BrandRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/brands")
@Tag(name = "Brands", description = "Fashion Brands Management")
public class BrandController {

    @Autowired
    private BrandRepository brandRepository;

    @GetMapping
    @Operation(summary = "Get all active brands")
    public ResponseEntity<ApiResponse<List<Brand>>> getBrands() {
        return ResponseEntity.ok(ApiResponse.success(brandRepository.findByIsActiveTrue()));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create new brand (Admin)")
    public ResponseEntity<ApiResponse<Brand>> createBrand(@RequestBody Brand brand) {
        Brand saved = brandRepository.save(brand);
        return ResponseEntity.ok(ApiResponse.success("Brand created", saved));
    }
}
