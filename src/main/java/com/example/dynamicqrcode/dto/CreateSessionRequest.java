package com.example.dynamicqrcode.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(description = "Request object for creating a new QR code session")
public class CreateSessionRequest {
    
    @Schema(description = "Account name for the QR code (e.g., user@example.com)", example = "user@example.com", required = true)
    @NotBlank(message = "Account name is required")
    @Size(min = 1, max = 100, message = "Account name must be between 1 and 100 characters")
    private String accountName;
    
    @Schema(description = "Issuer name for the QR code (e.g., MyApp)", example = "MyApp", required = true)
    @NotBlank(message = "Issuer is required")
    @Size(min = 1, max = 100, message = "Issuer must be between 1 and 100 characters")
    private String issuer;

    // Constructors
    public CreateSessionRequest() {}

    public CreateSessionRequest(String accountName, String issuer) {
        this.accountName = accountName;
        this.issuer = issuer;
    }

    // Getters and Setters
    public String getAccountName() {
        return accountName;
    }

    public void setAccountName(String accountName) {
        this.accountName = accountName;
    }

    public String getIssuer() {
        return issuer;
    }

    public void setIssuer(String issuer) {
        this.issuer = issuer;
    }
}
