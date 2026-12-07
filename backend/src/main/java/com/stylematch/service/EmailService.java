package com.stylematch.service;

import com.stylematch.entity.Order;
import com.stylematch.entity.OrderItem;
import com.stylematch.entity.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);
    private static final String BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

    private final RestClient restClient;
    private final String apiKey;
    private final String fromAddress;

    public EmailService(
            RestClient.Builder restClientBuilder,
            @Value("${app.email.api-key:}") String apiKey,
            @Value("${app.email.from:}") String fromAddress
    ) {
        this.restClient = restClientBuilder.build();
        this.apiKey = apiKey;
        this.fromAddress = fromAddress;
    }

    public void sendWelcomeEmail(User user) {
        String body = """
                Hi %s,

                Welcome to StyleMatch! We’re glad you’re here.

                Explore styles, discover outfit inspiration, and find pieces
                that feel like you.

                Happy styling,
                The StyleMatch team
                """.formatted(user.getFullName());

        sendTransactionalEmail(user.getEmail(), "Welcome to StyleMatch!", body, "welcome");
    }

    public void sendOrderConfirmation(String recipient, Order order) {
        StringBuilder body = new StringBuilder()
                .append("Thank you for shopping with StyleMatch. Here are your order details:\n\n")
                .append("Order number: ").append(order.getOrderNumber()).append('\n')
                .append("Order status: ").append(order.getOrderStatus()).append('\n')
                .append("Payment status: ").append(order.getPaymentStatus()).append("\n\n")
                .append("Items:\n");

        for (OrderItem item : order.getItems()) {
            body.append("- ")
                    .append(item.getProductTitle())
                    .append(" x ").append(item.getQuantity());
            if (item.getSize() != null && !item.getSize().isBlank()) {
                body.append(", size ").append(item.getSize());
            }
            if (item.getColor() != null && !item.getColor().isBlank()) {
                body.append(", color ").append(item.getColor());
            }
            body.append(" — ").append(formatCurrency(item.getSubtotal())).append('\n');
        }

        body.append("\nSubtotal: ").append(formatCurrency(order.getSubtotal()))
                .append("\nDiscount: ").append(formatCurrency(order.getDiscountAmount()))
                .append("\nShipping: ").append(formatCurrency(order.getShippingFee()))
                .append("\nTotal: ").append(formatCurrency(order.getTotalAmount()))
                .append("\n\nWe’ll keep you updated as your order progresses.")
                .append("\n\nThe StyleMatch team");

        sendTransactionalEmail(
                recipient,
                "Your StyleMatch order " + order.getOrderNumber(),
                body.toString(),
                "order details"
        );
    }

    public void sendAssistantReply(String recipient, String content) {
        send(recipient, "Your StyleMatch style advice", content);
    }

    private void sendTransactionalEmail(String recipient, String subject, String body, String emailType) {
        try {
            send(recipient, subject, body);
            logger.info("Brevo accepted the StyleMatch {} email.", emailType);
        } catch (RestClientException | IllegalStateException exception) {
            logger.error("Failed to send the StyleMatch {} email.", emailType, exception);
        }
    }

    private void send(String recipient, String subject, String body) {
        if (apiKey.isBlank() || fromAddress.isBlank()) {
            throw new IllegalStateException("Configure BREVO_API_KEY and MAIL_FROM to enable email delivery.");
        }

        restClient.post()
                .uri(BREVO_API_URL)
                .header("api-key", apiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .body(Map.of(
                        "sender", Map.of(
                                "name", "StyleMatch",
                                "email", fromAddress
                        ),
                        "to", List.of(Map.of("email", recipient)),
                        "subject", subject,
                        "textContent", body
                ))
                .retrieve()
                .toBodilessEntity();
    }

    private String formatCurrency(BigDecimal amount) {
        return NumberFormat.getCurrencyInstance(Locale.forLanguageTag("en-IN")).format(amount);
    }
}
