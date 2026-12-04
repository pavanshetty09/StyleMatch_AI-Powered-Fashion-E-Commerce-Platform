package com.stylematch.controller;

import com.stylematch.dto.ApiResponse;
import com.stylematch.entity.User;
import com.stylematch.entity.UserAddress;
import com.stylematch.entity.UserStylePreference;
import com.stylematch.repository.UserAddressRepository;
import com.stylematch.repository.UserRepository;
import com.stylematch.repository.UserStylePreferenceRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/user")
@Tag(name = "User Profile", description = "User Addresses, Style Preferences, and Onboarding")
public class UserProfileController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserAddressRepository addressRepository;

    @Autowired
    private UserStylePreferenceRepository preferenceRepository;

    @GetMapping("/addresses")
    @Operation(summary = "Get current user saved addresses")
    public ResponseEntity<ApiResponse<List<UserAddress>>> getAddresses(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(ApiResponse.success(addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtDesc(user.getId())));
    }

    @PostMapping("/addresses")
    @Operation(summary = "Add new shipping address")
    public ResponseEntity<ApiResponse<UserAddress>> addAddress(
            Authentication authentication,
            @RequestBody UserAddress address
    ) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        address.setUser(user);
        if (Boolean.TRUE.equals(address.getIsDefault())) {
            addressRepository.findByUserIdAndIsDefaultTrue(user.getId()).ifPresent(def -> {
                def.setIsDefault(false);
                addressRepository.save(def);
            });
        }
        return ResponseEntity.ok(ApiResponse.success("Address added", addressRepository.save(address)));
    }

    @GetMapping("/style-preferences")
    @Operation(summary = "Get user style preferences")
    public ResponseEntity<ApiResponse<UserStylePreference>> getPreferences(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        UserStylePreference pref = preferenceRepository.findByUserId(user.getId()).orElse(null);
        return ResponseEntity.ok(ApiResponse.success(pref));
    }

    @PostMapping("/style-preferences")
    @Transactional
    @Operation(summary = "Save or update style preferences onboarding")
    public ResponseEntity<ApiResponse<UserStylePreference>> savePreferences(
            Authentication authentication,
            @RequestBody UserStylePreference newPref
    ) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        UserStylePreference pref = preferenceRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    UserStylePreference p = new UserStylePreference();
                    p.setUser(user);
                    return p;
                });

        pref.setPreferredStyles(newPref.getPreferredStyles());
        pref.setPreferredColors(newPref.getPreferredColors());
        pref.setPreferredCategories(newPref.getPreferredCategories());
        pref.setBudgetRange(newPref.getBudgetRange());
        pref.setShoppingPreferences(newPref.getShoppingPreferences());
        pref.setPreferredOccasions(newPref.getPreferredOccasions());

        return ResponseEntity.ok(ApiResponse.success("Preferences updated", preferenceRepository.save(pref)));
    }
}
