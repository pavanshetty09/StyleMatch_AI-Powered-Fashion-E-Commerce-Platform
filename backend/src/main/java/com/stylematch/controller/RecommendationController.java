package com.stylematch.controller;

import com.stylematch.dto.ApiResponse;
import com.stylematch.service.RecommendationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/recommendations")
@Tag(name = "AI Style Recommendations", description = "Personalized Fashion & Outfit Recommendations")
public class RecommendationController {

    @Autowired
    private RecommendationService recommendationService;

    @GetMapping
    @Operation(summary = "Get personalized style recommendations via query parameters")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRecommendations(
            @RequestParam(required = false) String audience,
            @RequestParam(required = false) String occasion,
            @RequestParam(required = false) String style,
            @RequestParam(required = false) BigDecimal budget,
            @RequestParam(required = false) String color,
            Authentication authentication
    ) {
        String email = authentication != null ? authentication.getName() : null;
        Map<String, Object> recs = recommendationService.generateRecommendations(audience, occasion, style, budget, color, email);
        return ResponseEntity.ok(ApiResponse.success(recs));
    }

    @PostMapping("/generate")
    @Operation(summary = "Generate style recommendations using interactive filters payload")
    public ResponseEntity<ApiResponse<Map<String, Object>>> generateRecommendations(
            @RequestBody Map<String, Object> request,
            Authentication authentication
    ) {
        String audience = (String) request.get("audience");
        String occasion = (String) request.get("occasion");
        String style = (String) request.get("style");
        String color = (String) request.get("color");
        BigDecimal budget = request.get("budget") != null ? new BigDecimal(request.get("budget").toString()) : null;
        String email = authentication != null ? authentication.getName() : null;

        Map<String, Object> recs = recommendationService.generateRecommendations(audience, occasion, style, budget, color, email);
        return ResponseEntity.ok(ApiResponse.success("Recommendations generated successfully", recs));
    }
}
