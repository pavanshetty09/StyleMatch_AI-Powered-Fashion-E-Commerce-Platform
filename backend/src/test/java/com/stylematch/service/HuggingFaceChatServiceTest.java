package com.stylematch.service;

import com.stylematch.dto.AssistantChatRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.jsonPath;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;

class HuggingFaceChatServiceTest {

    private static final String COMPLETIONS_URL = "https://router.huggingface.co/v1/chat/completions";

    private RestTemplate restTemplate;
    private MockRestServiceServer server;

    @BeforeEach
    void setUp() {
        restTemplate = new RestTemplate();
        server = MockRestServiceServer.bindTo(restTemplate).build();
    }

    @Test
    void sendsPromptAndConversationToHuggingFace() {
        HuggingFaceChatService service = new HuggingFaceChatService(
                restTemplate, "hf-test-token", "openai/gpt-oss-20b", COMPLETIONS_URL);
        server.expect(requestTo(COMPLETIONS_URL))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("Authorization", "Bearer hf-test-token"))
                .andExpect(jsonPath("$.model").value("openai/gpt-oss-20b"))
                .andExpect(jsonPath("$.messages[0].role").value("system"))
                .andExpect(jsonPath("$.messages[1].content").value("I like neutral colors."))
                .andExpect(jsonPath("$.messages[2].content").value("Suggest a smart-casual outfit."))
                .andRespond(withSuccess("""
                        {"choices":[{"message":{"content":"Try tailored trousers with a relaxed knit."}}]}
                        """, MediaType.APPLICATION_JSON));

        String reply = service.reply(new AssistantChatRequest(
                "Suggest a smart-casual outfit.",
                List.of(new AssistantChatRequest.ChatMessage("user", "I like neutral colors."))));

        assertEquals("Try tailored trousers with a relaxed knit.", reply);
        server.verify();
    }

    @Test
    void reportsMissingHuggingFaceTokenAsServiceUnavailable() {
        HuggingFaceChatService service = new HuggingFaceChatService(
                restTemplate, "", "openai/gpt-oss-20b", COMPLETIONS_URL);

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> service.reply(new AssistantChatRequest("What should I wear?", List.of())));

        assertEquals(503, exception.getStatusCode().value());
        server.verify();
    }

    @Test
    void reportsInvalidProviderResponseAsBadGateway() {
        HuggingFaceChatService service = new HuggingFaceChatService(
                restTemplate, "hf-test-token", "openai/gpt-oss-20b", COMPLETIONS_URL);
        server.expect(requestTo(COMPLETIONS_URL))
                .andRespond(withSuccess("{}", MediaType.APPLICATION_JSON));

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> service.reply(new AssistantChatRequest("What should I wear?", List.of())));

        assertEquals(502, exception.getStatusCode().value());
        server.verify();
    }

    @Test
    void explainsWhenConfiguredModelHasNoInferenceProvider() {
        HuggingFaceChatService service = new HuggingFaceChatService(
                restTemplate, "hf-test-token", "unsupported/model", COMPLETIONS_URL);
        server.expect(requestTo(COMPLETIONS_URL))
                .andRespond(withStatus(HttpStatus.NOT_FOUND));

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> service.reply(new AssistantChatRequest("What should I wear?", List.of())));

        assertEquals(502, exception.getStatusCode().value());
        assertTrue(exception.getReason().contains("HF_MODEL"));
        server.verify();
    }

    @Test
    void explainsWhenHuggingFaceRejectsTheToken() {
        HuggingFaceChatService service = new HuggingFaceChatService(
                restTemplate, "hf-test-token", "openai/gpt-oss-20b", COMPLETIONS_URL);
        server.expect(requestTo(COMPLETIONS_URL))
                .andRespond(withStatus(HttpStatus.UNAUTHORIZED));

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> service.reply(new AssistantChatRequest("What should I wear?", List.of())));

        assertEquals(503, exception.getStatusCode().value());
        assertTrue(exception.getReason().contains("HF_TOKEN"));
        server.verify();
    }
}
