package com.stylematch.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.stylematch.dto.AssistantChatRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class HuggingFaceChatService {

    private static final Logger logger = LoggerFactory.getLogger(HuggingFaceChatService.class);
    private static final String SYSTEM_PROMPT = """
            You are StyleMatch's friendly fashion and outfit assistant. Give concise, practical advice about
            clothing, colors, fit, occasions, and outfit coordination. Keep recommendations inclusive and
            respectful. You do not have access to the live product catalog, inventory, customer accounts,
            orders, or payments, so never claim a product is available or state a current price or order status.
            When asked about those details, direct the customer to browse the shop or their account dashboard.
            Do not request passwords, payment card details, or other sensitive information.
            """;

    private final RestTemplate restTemplate;
    private final String token;
    private final String model;
    private final String completionsUrl;

    public HuggingFaceChatService(
            RestTemplate restTemplate,
            @Value("${huggingface.token:}") String token,
            @Value("${huggingface.model:openai/gpt-oss-20b}") String model,
            @Value("${huggingface.chat.completions-url:https://router.huggingface.co/v1/chat/completions}") String completionsUrl
    ) {
        this.restTemplate = restTemplate;
        this.token = token;
        this.model = model;
        this.completionsUrl = completionsUrl;
    }

    public String reply(AssistantChatRequest request) {
        if (token == null || token.isBlank()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Fashion assistant is not configured. Set the backend HF_TOKEN.");
        }

        List<Map<String, String>> messages = new ArrayList<>();
        messages.add(Map.of("role", "system", "content", SYSTEM_PROMPT));
        if (request.history() != null) {
            request.history().forEach(message ->
                    messages.add(Map.of("role", message.role(), "content", message.content())));
        }
        messages.add(Map.of("role", "user", "content", request.message()));

        Map<String, Object> payload = new HashMap<>();
        payload.put("model", model);
        payload.put("messages", messages);
        payload.put("max_tokens", 300);
        payload.put("temperature", 0.7);

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(token);
        headers.setContentType(MediaType.APPLICATION_JSON);

        JsonNode response;
        try {
            response = restTemplate.postForObject(
                    completionsUrl,
                    new HttpEntity<>(payload, headers),
                    JsonNode.class
            );
        } catch (RestClientResponseException exception) {
            int upstreamStatus = exception.getStatusCode().value();
            logger.warn("Hugging Face request failed for model {} with status {}", model, upstreamStatus);
            if (upstreamStatus == 401 || upstreamStatus == 403) {
                throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                        "Hugging Face rejected HF_TOKEN. Check that it is valid and has Inference Providers permission.");
            }
            if (upstreamStatus == 429) {
                throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                        "Hugging Face rate limit or usage quota was reached. Please try again later.");
            }
            if (upstreamStatus == 400 || upstreamStatus == 404) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                        "The configured Hugging Face model is unavailable. Set HF_MODEL to a model with a live Inference Provider.");
            }
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Fashion assistant could not complete the request. Please try again later.");
        } catch (ResourceAccessException exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Fashion assistant is temporarily unreachable. Please try again later.");
        }

        String reply = response == null
                ? ""
                : response.path("choices").path(0).path("message").path("content").asText("").trim();
        if (reply.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Fashion assistant returned an empty response. Please try again.");
        }
        return reply;
    }
}
