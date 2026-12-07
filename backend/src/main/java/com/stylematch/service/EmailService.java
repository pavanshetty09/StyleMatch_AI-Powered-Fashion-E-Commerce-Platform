package com.stylematch.service;

import com.stylematch.entity.Order;
import com.stylematch.entity.OrderItem;
import com.stylematch.entity.User;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.util.Locale;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final String mailHost;
    private final String fromAddress;

    public EmailService(
            ObjectProvider<JavaMailSender> mailSenderProvider,
            @Value("${spring.mail.host:}") String mailHost,
            @Value("${app.email.from:}") String fromAddress
    ) {
        this.mailSenderProvider = mailSenderProvider;
        this.mailHost = mailHost;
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
        } catch (MailException | IllegalStateException exception) {
            logger.error("Failed to send the StyleMatch {} email.", emailType, exception);
        }
    }

    private void send(String recipient, String subject, String body) {
        if (mailHost.isBlank() || fromAddress.isBlank()) {
            throw new IllegalStateException("Configure MAIL_HOST and MAIL_FROM to enable email delivery.");
        }

        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null) {
            throw new IllegalStateException("Email delivery is not configured.");
        }

        MimeMessage message = mailSender.createMimeMessage();
        try {
            MimeMessageHelper helper = new MimeMessageHelper(message, false, "UTF-8");
            helper.setFrom(fromAddress);
            helper.setTo(recipient);
            helper.setSubject(subject);
            helper.setText(body, false);
        } catch (MessagingException exception) {
            throw new IllegalStateException("Could not prepare the email message.", exception);
        }
        mailSender.send(message);
    }

    private String formatCurrency(BigDecimal amount) {
        return NumberFormat.getCurrencyInstance(Locale.forLanguageTag("en-IN")).format(amount);
    }
}
