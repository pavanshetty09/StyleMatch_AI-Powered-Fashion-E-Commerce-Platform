package com.stylematch.controller;

import com.stylematch.dto.ApiResponse;
import com.stylematch.entity.Outfit;
import com.stylematch.service.OutfitService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/outfits")
@Tag(name = "Outfit Builder", description = "Complete Outfit Discovery and Outfit Builder Endpoints")
public class OutfitController {

    @Autowired
    private OutfitService outfitService;

    @GetMapping
    @Operation(summary = "Get all outfits")
    public ResponseEntity<ApiResponse<List<Outfit>>> getOutfits() {
        return ResponseEntity.ok(ApiResponse.success(outfitService.getAllOutfits()));
    }

    @GetMapping("/featured")
    @Operation(summary = "Get featured outfits for hero/trending")
    public ResponseEntity<ApiResponse<List<Outfit>>> getFeaturedOutfits() {
        return ResponseEntity.ok(ApiResponse.success(outfitService.getFeaturedOutfits()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get outfit details by ID")
    public ResponseEntity<ApiResponse<Outfit>> getOutfitById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(outfitService.getOutfitById(id)));
    }

    @PostMapping("/custom")
    @Operation(summary = "Build and save custom outfit from outfit builder")
    public ResponseEntity<ApiResponse<Outfit>> createCustomOutfit(@RequestBody Map<String, Object> request) {
        String title = (String) request.getOrDefault("title", "My Custom Outfit");
        String occasion = (String) request.getOrDefault("occasion", "CASUAL");
        String styleType = (String) request.getOrDefault("styleType", "MINIMALIST");
        String description = (String) request.getOrDefault("description", "Curated with StyleMatch Outfit Builder");

        @SuppressWarnings("unchecked")
        List<Integer> ids = (List<Integer>) request.get("productIds");
        List<Long> productIds = ids != null ? ids.stream().map(Integer::longValue).toList() : List.of();

        Outfit outfit = outfitService.createCustomOutfit(title, occasion, styleType, description, productIds);
        return ResponseEntity.ok(ApiResponse.success("Custom outfit created", outfit));
    }
}
