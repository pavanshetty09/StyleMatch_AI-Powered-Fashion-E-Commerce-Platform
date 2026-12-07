package com.stylematch.controller;

import com.stylematch.dto.ApiResponse;
import com.stylematch.dto.AssistantChatRequest;
import com.stylematch.service.HuggingFaceChatService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/assistant")
@Tag(name = "Fashion Assistant", description = "Hugging Face-powered fashion assistant")
public class AssistantController {

    private final HuggingFaceChatService chatService;

    public AssistantController(HuggingFaceChatService chatService) {
        this.chatService = chatService;
    }

    @PostMapping("/chat")
    @Operation(summary = "Ask the fashion assistant a question")
    public ResponseEntity<ApiResponse<Map<String, String>>> chat(
            @Valid @RequestBody AssistantChatRequest request
    ) {
        String reply = chatService.reply(request);
        return ResponseEntity.ok(ApiResponse.success(Map.of("reply", reply)));
    }
}
