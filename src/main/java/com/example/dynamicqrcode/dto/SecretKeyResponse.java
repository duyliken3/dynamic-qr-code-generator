package com.example.dynamicqrcode.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Response containing secret key and configuration for OTP generation")
public class SecretKeyResponse {
    
    @Schema(description = "Secret key for OTP generation", example = "JBSWY3DPEHPK3PXP")
    private String secretKey;
    
    @Schema(description = "Account name for OTP generation", example = "user@example.com")
    private String accountName;
    
    @Schema(description = "Issuer name for OTP generation", example = "DynamicQRApp")
    private String issuer;
    
    public SecretKeyResponse() {}
    
    public SecretKeyResponse(String secretKey, String accountName, String issuer) {
        this.secretKey = secretKey;
        this.accountName = accountName;
        this.issuer = issuer;
    }
    
    public String getSecretKey() {
        return secretKey;
    }
    
    public void setSecretKey(String secretKey) {
        this.secretKey = secretKey;
    }
    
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
