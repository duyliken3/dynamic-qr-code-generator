package com.example.dynamicqrcode.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Response object for OTP verification")
public class OtpVerificationResponse {
    
    @Schema(description = "Indicates if the OTP code is valid", example = "true")
    private boolean valid;
    
    @Schema(description = "Response message", example = "OTP code is valid")
    private String message;
    
    @Schema(description = "Current expected OTP code", example = "123456")
    private String currentOtpCode;
    
    @Schema(description = "Time remaining until next OTP refresh in seconds", example = "25")
    private int timeRemaining;
    
    public OtpVerificationResponse() {}
    
    public OtpVerificationResponse(boolean valid, String message, String currentOtpCode, int timeRemaining) {
        this.valid = valid;
        this.message = message;
        this.currentOtpCode = currentOtpCode;
        this.timeRemaining = timeRemaining;
    }
    
    public boolean isValid() {
        return valid;
    }
    
    public void setValid(boolean valid) {
        this.valid = valid;
    }
    
    public String getMessage() {
        return message;
    }
    
    public void setMessage(String message) {
        this.message = message;
    }
    
    public String getCurrentOtpCode() {
        return currentOtpCode;
    }
    
    public void setCurrentOtpCode(String currentOtpCode) {
        this.currentOtpCode = currentOtpCode;
    }
    
    public int getTimeRemaining() {
        return timeRemaining;
    }
    
    public void setTimeRemaining(int timeRemaining) {
        this.timeRemaining = timeRemaining;
    }
}
