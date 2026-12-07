package com.stylematch.controller;

import com.stylematch.dto.ApiResponse;
import com.stylematch.dto.AssistantEmailRequest;
import com.stylematch.dto.AssistantChatRequest;
import com.stylematch.service.EmailService;
import com.stylematch.service.HuggingFaceChatService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClientException;

import java.util.Map;

@RestController
@RequestMapping("/api/assistant")
@Tag(name = "Fashion Assistant", description = "Hugging Face-powered fashion assistant")
public class AssistantController {

    private static final Logger logger = LoggerFactory.getLogger(AssistantController.class);

    private final HuggingFaceChatService chatService;
    private final EmailService emailService;

    public AssistantController(HuggingFaceChatService chatService, EmailService emailService) {
        this.chatService = chatService;
        this.emailService = emailService;
    }

    @PostMapping("/chat")
    @Operation(summary = "Ask the fashion assistant a question")
    public ResponseEntity<ApiResponse<Map<String, String>>> chat(
            @Valid @RequestBody AssistantChatRequest request
    ) {
        String reply = chatService.reply(request);
        return ResponseEntity.ok(ApiResponse.success(Map.of("reply", reply)));
    }

    @PostMapping("/email")
    @Operation(summary = "Email an assistant reply to a customer-provided address")
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> emailReply(
            Authentication authentication,
            @Valid @RequestBody AssistantEmailRequest request
    ) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Sign in before emailing an assistant reply."));
        }
        try {
            emailService.sendAssistantReply(request.recipient(), request.content());
        } catch (RestClientException | IllegalStateException exception) {
            logger.error("Failed to send an assistant reply email.", exception);
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(ApiResponse.error("Email delivery is unavailable. Please try again later."));
        }
        return ResponseEntity.ok(ApiResponse.success("Email sent successfully", Map.of("sent", true)));
    }
}
