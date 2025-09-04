package com.example.dynamicqrcode.service;

import com.example.dynamicqrcode.dto.OtpVerificationRequest;
import com.example.dynamicqrcode.dto.OtpVerificationResponse;
import com.example.dynamicqrcode.service.api.IOtpVerificationService;
import com.warrenstrange.googleauth.GoogleAuthenticator;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
public class OtpVerificationService implements IOtpVerificationService {

    private static final int PERIOD = 30;
    private final GoogleAuthenticator googleAuthenticator;

    public OtpVerificationService() {
        this.googleAuthenticator = new GoogleAuthenticator();
    }

    /**
     * Verify OTP code using GoogleAuth library
     */
    @Override
    public OtpVerificationResponse verifyOtpCode(OtpVerificationRequest request) {
        try {
            // Use secret key from request, fallback to default if not provided
            String secretKey = request.getSecretKey() != null ? request.getSecretKey() : "JBSWY3DPEHPK3PXP";
            
            // Parse OTP code to integer
            int otpCode;
            try {
                otpCode = Integer.parseInt(request.getOtpCode());
            } catch (NumberFormatException e) {
                return new OtpVerificationResponse(
                    false,
                    "Invalid OTP code format",
                    "",
                    0
                );
            }
            
            // Verify OTP using GoogleAuth library
            boolean isValid = googleAuthenticator.authorize(secretKey, otpCode);
            
            // Generate current OTP for display purposes
            String currentOtp = generateCurrentOtp(secretKey);
            
            return new OtpVerificationResponse(
                isValid,
                isValid ? "OTP code is valid" : "OTP code is invalid",
                currentOtp,
                getTimeRemaining()
            );
            
        } catch (Exception e) {
            return new OtpVerificationResponse(
                false,
                "Error verifying OTP code: " + e.getMessage(),
                "",
                0
            );
        }
    }

    /**
     * Generate current OTP code using GoogleAuth library
     */
    private String generateCurrentOtp(String secretKey) {
        try {
            int otpCode = googleAuthenticator.getTotpPassword(secretKey);
            return String.format("%06d", otpCode);
        } catch (Exception e) {
            return "000000"; // Fallback
        }
    }

    /**
     * Get time remaining until next time step
     */
    private int getTimeRemaining() {
        return PERIOD - (int) (Instant.now().getEpochSecond() % PERIOD);
    }
}
