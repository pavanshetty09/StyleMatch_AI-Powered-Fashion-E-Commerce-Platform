package com.stylematch.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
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

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

@Service
public class HuggingFaceChatService {

    private static final Logger logger = LoggerFactory.getLogger(HuggingFaceChatService.class);
    private static final Pattern EVENT_ID_PATTERN = Pattern.compile("[A-Za-z0-9_-]+");

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final String spaceUrl;

    public HuggingFaceChatService(
            RestTemplate restTemplate,
            ObjectMapper objectMapper,
            @Value("${huggingface.space-url:}") String spaceUrl
    ) {
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
        this.spaceUrl = spaceUrl;
    }

    public String reply(AssistantChatRequest request) {
        if (spaceUrl == null || spaceUrl.isBlank()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Fashion assistant is not configured. Set the backend HF_SPACE_URL.");
        }

        List<Map<String, String>> messages = new ArrayList<>();
        if (request.history() != null) {
            request.history().forEach(message ->
                    messages.add(Map.of("role", message.role(), "content", message.content())));
        }
        messages.add(Map.of("role", "user", "content", request.message()));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        String baseUrl = spaceUrl.replaceAll("/+$", "");
        JsonNode queuedResponse;
        try {
            queuedResponse = restTemplate.postForObject(
                    baseUrl + "/gradio_api/call/chat",
                    new HttpEntity<>(Map.of("data", List.of(messages)), headers),
                    JsonNode.class
            );
        } catch (RestClientResponseException exception) {
            logger.warn("Hugging Face Space queue request failed with status {}", exception.getStatusCode().value());
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Fashion assistant could not reach its Hugging Face Space. Check HF_SPACE_URL and that the Space is public.");
        } catch (ResourceAccessException exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Hugging Face Space is starting or busy. Please try again shortly.");
        }

        String eventId = queuedResponse == null ? "" : queuedResponse.path("event_id").asText("");
        if (!EVENT_ID_PATTERN.matcher(eventId).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Hugging Face Space returned an invalid queue response.");
        }

        String events;
        try {
            events = restTemplate.getForObject(
                    baseUrl + "/gradio_api/call/chat/" + eventId,
                    String.class
            );
        } catch (RestClientResponseException exception) {
            logger.warn("Hugging Face Space generation failed with status {}", exception.getStatusCode().value());
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Hugging Face Space could not generate a reply. Check its status and daily ZeroGPU quota.");
        } catch (ResourceAccessException exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Hugging Face Space is still generating or waiting for ZeroGPU. Please try again shortly.");
        }

        String reply = readCompletedReply(events);
        if (reply.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Hugging Face Space returned an empty response. Please try again.");
        }
        return reply;
    }

    private String readCompletedReply(String events) {
        if (events == null) {
            return "";
        }

        String eventName = "";
        for (String line : events.split("\\R")) {
            if (line.startsWith("event:")) {
                eventName = line.substring("event:".length()).trim();
            } else if (line.startsWith("data:") && "complete".equals(eventName)) {
                String data = line.substring("data:".length()).trim();
                try {
                    JsonNode result = objectMapper.readTree(data);
                    return result.path(0).asText("").trim();
                } catch (IOException exception) {
                    throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                            "Hugging Face Space returned an invalid response.");
                }
            } else if (line.startsWith("data:") && "error".equals(eventName)) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                        "Hugging Face Space could not generate a reply. Check its status and daily ZeroGPU quota.");
            }
        }
        return "";
    }
}
