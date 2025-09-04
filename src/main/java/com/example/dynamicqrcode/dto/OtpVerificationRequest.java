package com.example.dynamicqrcode.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

@Schema(description = "Request object for OTP verification")
public class OtpVerificationRequest {
    
    @Schema(description = "6-digit OTP code to verify", example = "123456", required = true)
    @NotBlank(message = "OTP code is required")
    @Pattern(regexp = "^\\d{6}$", message = "OTP code must be exactly 6 digits")
    private String otpCode;
    
    @Schema(description = "Account name for context (optional)", example = "user@example.com")
    @Size(max = 100, message = "Account name must not exceed 100 characters")
    private String accountName;
    
    @Schema(description = "Secret key for OTP generation (optional)", example = "JBSWY3DPEHPK3PXP")
    private String secretKey;
    
    public OtpVerificationRequest() {}
    
    public OtpVerificationRequest(String otpCode, String accountName) {
        this.otpCode = otpCode;
        this.accountName = accountName;
    }
    
    public String getOtpCode() {
        return otpCode;
    }
    
    public void setOtpCode(String otpCode) {
        this.otpCode = otpCode;
    }
    
    public String getAccountName() {
        return accountName;
    }
    
    public void setAccountName(String accountName) {
        this.accountName = accountName;
    }
    
    public String getSecretKey() {
        return secretKey;
    }
    
    public void setSecretKey(String secretKey) {
        this.secretKey = secretKey;
    }
}
