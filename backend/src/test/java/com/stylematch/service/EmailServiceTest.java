package com.stylematch.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.jsonPath;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class EmailServiceTest {

    private RestClient.Builder restClientBuilder;
    private MockRestServiceServer server;

    @BeforeEach
    void setUp() {
        restClientBuilder = RestClient.builder();
        server = MockRestServiceServer.bindTo(restClientBuilder).build();
    }

    @Test
    void sendsAssistantReplyThroughResendApi() {
        EmailService service = new EmailService(
                restClientBuilder, "re_test_key", "StyleMatch <mail@example.com>");
        server.expect(requestTo("https://api.resend.com/emails"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("Authorization", "Bearer re_test_key"))
                .andExpect(jsonPath("$.from").value("StyleMatch <mail@example.com>"))
                .andExpect(jsonPath("$.to[0]").value("customer@example.com"))
                .andExpect(jsonPath("$.subject").value("Your StyleMatch style advice"))
                .andExpect(jsonPath("$.text").value("Try a cream blazer with navy trousers."))
                .andRespond(withSuccess("{\"id\":\"email_test_id\"}", MediaType.APPLICATION_JSON));

        service.sendAssistantReply("customer@example.com", "Try a cream blazer with navy trousers.");

        server.verify();
    }

    @Test
    void rejectsEmailSendingWhenResendIsNotConfigured() {
        EmailService service = new EmailService(
                restClientBuilder, "", "StyleMatch <mail@example.com>");

        assertThrows(IllegalStateException.class,
                () -> service.sendAssistantReply("customer@example.com", "Style advice."));

        server.verify();
    }
}
