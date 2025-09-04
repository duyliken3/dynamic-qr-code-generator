package com.example.dynamicqrcode.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;

@Schema(description = "Response object containing QR code session information")
public class QrCodeResponse {
    @Schema(description = "Unique session identifier", example = "123e4567-e89b-12d3-a456-426614174000")
    private String sessionId;
    
    @Schema(description = "Base64 encoded QR code image", example = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...")
    private String qrCodeBase64;
    
    @Schema(description = "Current 6-digit OTP code", example = "123456")
    private String otpCode;
    
    @Schema(description = "Time remaining until next refresh in seconds", example = "25")
    private int timeRemaining;
    
    @Schema(description = "Timestamp of last refresh", example = "2023-12-01T10:30:00")
    private LocalDateTime lastRefreshed;
    
    @Schema(description = "Indicates if the operation was successful", example = "true")
    private boolean success;
    
    @Schema(description = "Response message", example = "QR code generated successfully")
    private String message;

    // Constructors
    public QrCodeResponse() {}

    public QrCodeResponse(String sessionId, String qrCodeBase64, String otpCode, int timeRemaining, LocalDateTime lastRefreshed) {
        this.sessionId = sessionId;
        this.qrCodeBase64 = qrCodeBase64;
        this.otpCode = otpCode;
        this.timeRemaining = timeRemaining;
        this.lastRefreshed = lastRefreshed;
        this.success = true;
        this.message = "QR code generated successfully";
    }

    public QrCodeResponse(boolean success, String message) {
        this.success = success;
        this.message = message;
    }

    // Getters and Setters
    public String getSessionId() {
        return sessionId;
    }

    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }

    public String getQrCodeBase64() {
        return qrCodeBase64;
    }

    public void setQrCodeBase64(String qrCodeBase64) {
        this.qrCodeBase64 = qrCodeBase64;
    }

    public String getOtpCode() {
        return otpCode;
    }

    public void setOtpCode(String otpCode) {
        this.otpCode = otpCode;
    }

    public int getTimeRemaining() {
        return timeRemaining;
    }

    public void setTimeRemaining(int timeRemaining) {
        this.timeRemaining = timeRemaining;
    }

    public LocalDateTime getLastRefreshed() {
        return lastRefreshed;
    }

    public void setLastRefreshed(LocalDateTime lastRefreshed) {
        this.lastRefreshed = lastRefreshed;
    }

    public boolean isSuccess() {
        return success;
    }

    public void setSuccess(boolean success) {
        this.success = success;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
