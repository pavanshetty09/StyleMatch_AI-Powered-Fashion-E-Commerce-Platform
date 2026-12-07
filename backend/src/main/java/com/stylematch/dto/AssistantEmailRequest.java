package com.stylematch.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AssistantEmailRequest(
        @NotBlank @Email @Size(max = 254) String recipient,
        @NotBlank @Size(max = 8000) String content
) {}
