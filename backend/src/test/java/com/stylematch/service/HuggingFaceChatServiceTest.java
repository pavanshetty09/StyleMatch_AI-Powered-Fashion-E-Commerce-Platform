package com.stylematch.service;

import com.fasterxml.jackson.databind.ObjectMapper;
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
import static org.springframework.test.web.client.match.MockRestRequestMatchers.jsonPath;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class HuggingFaceChatServiceTest {

    private static final String SPACE_URL = "https://stylematch-assistant.hf.space";

    private RestTemplate restTemplate;
    private MockRestServiceServer server;

    @BeforeEach
    void setUp() {
        restTemplate = new RestTemplate();
        server = MockRestServiceServer.bindTo(restTemplate).build();
    }

    @Test
    void sendsConversationToSpaceAndReturnsCompletedReply() {
        HuggingFaceChatService service = new HuggingFaceChatService(
                restTemplate, new ObjectMapper(), SPACE_URL);
        server.expect(requestTo(SPACE_URL + "/gradio_api/call/chat"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(jsonPath("$.data[0][0].content").value("I like neutral colors."))
                .andExpect(jsonPath("$.data[0][1].content").value("Suggest a smart-casual outfit."))
                .andRespond(withSuccess("{\"event_id\":\"test-event-123\"}", MediaType.APPLICATION_JSON));
        server.expect(requestTo(SPACE_URL + "/gradio_api/call/chat/test-event-123"))
                .andExpect(method(HttpMethod.GET))
                .andRespond(withSuccess(
                        "event: complete\ndata: [\"Try tailored trousers with a relaxed knit.\"]\n\n",
                        MediaType.TEXT_EVENT_STREAM));

        String reply = service.reply(new AssistantChatRequest(
                "Suggest a smart-casual outfit.",
                List.of(new AssistantChatRequest.ChatMessage("user", "I like neutral colors."))));

        assertEquals("Try tailored trousers with a relaxed knit.", reply);
        server.verify();
    }

    @Test
    void reportsMissingSpaceUrlAsServiceUnavailable() {
        HuggingFaceChatService service = new HuggingFaceChatService(
                restTemplate, new ObjectMapper(), "");

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> service.reply(new AssistantChatRequest("What should I wear?", List.of())));

        assertEquals(503, exception.getStatusCode().value());
        assertTrue(exception.getReason().contains("HF_SPACE_URL"));
        server.verify();
    }

    @Test
    void rejectsInvalidGradioQueueResponse() {
        HuggingFaceChatService service = new HuggingFaceChatService(
                restTemplate, new ObjectMapper(), SPACE_URL);
        server.expect(requestTo(SPACE_URL + "/gradio_api/call/chat"))
                .andRespond(withSuccess("{}", MediaType.APPLICATION_JSON));

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> service.reply(new AssistantChatRequest("What should I wear?", List.of())));

        assertEquals(502, exception.getStatusCode().value());
        assertTrue(exception.getReason().contains("queue response"));
        server.verify();
    }

    @Test
    void reportsUnavailableSpaceAsBadGateway() {
        HuggingFaceChatService service = new HuggingFaceChatService(
                restTemplate, new ObjectMapper(), SPACE_URL);
        server.expect(requestTo(SPACE_URL + "/gradio_api/call/chat"))
                .andRespond(withStatus(HttpStatus.NOT_FOUND));

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> service.reply(new AssistantChatRequest("What should I wear?", List.of())));

        assertEquals(502, exception.getStatusCode().value());
        assertTrue(exception.getReason().contains("HF_SPACE_URL"));
        server.verify();
    }
}
