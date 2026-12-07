package com.stylematch.controller;

import com.stylematch.dto.ApiResponse;
import com.stylematch.dto.AuthResponse;
import com.stylematch.dto.LoginRequest;
import com.stylematch.dto.RegisterRequest;
import com.stylematch.entity.Role;
import com.stylematch.entity.SellerProfile;
import com.stylematch.entity.User;
import com.stylematch.exception.BadRequestException;
import com.stylematch.repository.RoleRepository;
import com.stylematch.repository.SellerProfileRepository;
import com.stylematch.repository.UserRepository;
import com.stylematch.security.JwtTokenProvider;
import com.stylematch.service.EmailService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentication", description = "Authentication and User Registration Endpoints")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private SellerProfileRepository sellerProfileRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @Autowired
    private EmailService emailService;

    @PostMapping("/login")
    @Operation(summary = "User Login with email and password")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = tokenProvider.generateToken(authentication);
        String refreshToken = tokenProvider.generateRefreshToken(loginRequest.getEmail());

        User user = userRepository.findByEmail(loginRequest.getEmail()).orElseThrow();
        List<String> roles = user.getRoles().stream()
                .map(Role::getName)
                .collect(Collectors.toList());

        AuthResponse authResponse = new AuthResponse(jwt, refreshToken, user.getId(), user.getEmail(), user.getFullName(), roles);
        return ResponseEntity.ok(ApiResponse.success("Login successful", authResponse));
    }

    @PostMapping("/register")
    @Operation(summary = "Register new Customer or Seller")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest registerRequest) {
        if (userRepository.existsByEmail(registerRequest.getEmail())) {
            throw new BadRequestException("Email is already registered: " + registerRequest.getEmail());
        }

        User user = new User(
                registerRequest.getEmail(),
                passwordEncoder.encode(registerRequest.getPassword()),
                registerRequest.getFullName(),
                registerRequest.getPhoneNumber()
        );

        Set<Role> roles = new HashSet<>();
        Role customerRole = roleRepository.findByName("ROLE_CUSTOMER")
                .orElseGet(() -> roleRepository.save(new Role("ROLE_CUSTOMER")));
        roles.add(customerRole);

        if ("SELLER".equalsIgnoreCase(registerRequest.getRole())) {
            Role sellerRole = roleRepository.findByName("ROLE_SELLER")
                    .orElseGet(() -> roleRepository.save(new Role("ROLE_SELLER")));
            roles.add(sellerRole);
        }

        user.setRoles(roles);
        User savedUser = userRepository.save(user);

        if ("SELLER".equalsIgnoreCase(registerRequest.getRole())) {
            SellerProfile sellerProfile = new SellerProfile();
            sellerProfile.setUser(savedUser);
            String storeName = registerRequest.getStoreName() != null ? registerRequest.getStoreName() : savedUser.getFullName() + " Atelier";
            sellerProfile.setStoreName(storeName);
            sellerProfile.setStoreSlug(storeName.toLowerCase().replaceAll("[^a-z0-9]", "-") + "-" + savedUser.getId());
            sellerProfile.setBusinessEmail(savedUser.getEmail());
            sellerProfile.setBusinessPhone(savedUser.getPhoneNumber() != null ? savedUser.getPhoneNumber() : "0000000000");
            sellerProfile.setIsVerified(true);
            sellerProfileRepository.save(sellerProfile);
        }

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(registerRequest.getEmail(), registerRequest.getPassword())
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);

        String jwt = tokenProvider.generateToken(authentication);
        String refreshToken = tokenProvider.generateRefreshToken(savedUser.getEmail());

        List<String> userRoles = savedUser.getRoles().stream()
                .map(Role::getName)
                .collect(Collectors.toList());

        emailService.sendWelcomeEmail(savedUser);

        AuthResponse authResponse = new AuthResponse(jwt, refreshToken, savedUser.getId(), savedUser.getEmail(), savedUser.getFullName(), userRoles);
        return ResponseEntity.ok(ApiResponse.success("Registration successful", authResponse));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Refresh JWT access token using refresh token")
    public ResponseEntity<ApiResponse<Map<String, String>>> refresh(@RequestBody Map<String, String> request) {
        String refreshToken = request.get("refreshToken");
        if (refreshToken != null && tokenProvider.validateToken(refreshToken)) {
            String email = tokenProvider.getUsernameFromToken(refreshToken);
            User user = userRepository.findByEmail(email).orElseThrow(() -> new BadRequestException("User not found"));

            UsernamePasswordAuthenticationToken authentication =
                    new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities());
            String newAccessToken = tokenProvider.generateToken(authentication);

            return ResponseEntity.ok(ApiResponse.success("Token refreshed", Map.of("token", newAccessToken)));
        }
        throw new BadRequestException("Invalid or expired refresh token");
    }

    @GetMapping("/me")
    @Operation(summary = "Get current authenticated user profile")
    public ResponseEntity<ApiResponse<User>> getCurrentUser(Authentication authentication) {
        if (authentication == null) {
            throw new BadRequestException("Not authenticated");
        }
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new BadRequestException("User not found"));
        return ResponseEntity.ok(ApiResponse.success(user));
    }
}
