package com.example.dynamicqrcode.util;

import com.warrenstrange.googleauth.GoogleAuthenticator;
import com.warrenstrange.googleauth.GoogleAuthenticatorKey;

public class OtpAuthUtil {

    private static final int TIME_STEP = 30; // 30 seconds
    private final GoogleAuthenticator googleAuthenticator;

    public OtpAuthUtil() {
        this.googleAuthenticator = new GoogleAuthenticator();
    }

    public String generateSecretKey() {
        GoogleAuthenticatorKey key = googleAuthenticator.createCredentials();
        return key.getKey();
    }

    public String generateTotp(String secretKey) {
        try {
            int otpCode = googleAuthenticator.getTotpPassword(secretKey);
            return String.format("%06d", otpCode);
        } catch (Exception e) {
            throw new RuntimeException("Error generating TOTP", e);
        }
    }

    public String generateTotp(String secretKey, long timeIndex) {
        // GoogleAuth library doesn't support custom time index directly
        // For compatibility, we'll use the current time method
        return generateTotp(secretKey);
    }

    public String generateOtpAuthUri(String secretKey, String accountName, String issuer) {
        return String.format("otpauth://totp/%s?secret=%s&issuer=%s&algorithm=SHA1&digits=6&period=%d",
                accountName, secretKey, issuer, TIME_STEP);
    }

    public long getCurrentTimeStep() {
        return System.currentTimeMillis() / 1000 / TIME_STEP;
    }

    public int getTimeRemaining() {
        long currentTime = System.currentTimeMillis() / 1000;
        return (int) (TIME_STEP - (currentTime % TIME_STEP));
    }
}


