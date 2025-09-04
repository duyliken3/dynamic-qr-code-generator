package com.example.dynamicqrcode.service;

import com.example.dynamicqrcode.dto.OtpVerificationRequest;
import com.example.dynamicqrcode.dto.OtpVerificationResponse;
import com.example.dynamicqrcode.service.api.IOtpVerificationService;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;

@Service
public class OtpVerificationService implements IOtpVerificationService {

    private static final String ALGORITHM = "HmacSHA1";
    private static final int DIGITS = 6;
    private static final int PERIOD = 30;
    private static final int WINDOW = 1; // Allow 1 time step before/after current

    /**
     * Verify OTP code using TOTP algorithm
     */
    @Override
    public OtpVerificationResponse verifyOtpCode(OtpVerificationRequest request) {
        try {
            // Use secret key from request, fallback to default if not provided
            String secretKey = request.getSecretKey() != null ? request.getSecretKey() : "JBSWY3DPEHPK3PXP";
            
            // Generate expected OTP codes for current time window
            String currentOtp = generateTotp(secretKey, getCurrentTimeStep());
            String previousOtp = generateTotp(secretKey, getCurrentTimeStep() - 1);
            String nextOtp = generateTotp(secretKey, getCurrentTimeStep() + 1);
            
            // Check if provided OTP matches any of the expected codes
            boolean isValid = request.getOtpCode().equals(currentOtp) ||
                             request.getOtpCode().equals(previousOtp) ||
                             request.getOtpCode().equals(nextOtp);
            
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
     * Generate TOTP code for given time step
     */
    private String generateTotp(String secretKey, long timeStep) throws NoSuchAlgorithmException, InvalidKeyException {
        // Convert secret key from Base32 to bytes
        byte[] key = base32Decode(secretKey);
        
        // Create HMAC-SHA1
        Mac mac = Mac.getInstance(ALGORITHM);
        SecretKeySpec secretKeySpec = new SecretKeySpec(key, ALGORITHM);
        mac.init(secretKeySpec);
        
        // Convert time step to bytes
        byte[] timeBytes = ByteBuffer.allocate(8).putLong(timeStep).array();
        
        // Generate HMAC
        byte[] hash = mac.doFinal(timeBytes);
        
        // Extract dynamic binary code
        int offset = hash[hash.length - 1] & 0xf;
        int binary = ((hash[offset] & 0x7f) << 24) |
                     ((hash[offset + 1] & 0xff) << 16) |
                     ((hash[offset + 2] & 0xff) << 8) |
                     (hash[offset + 3] & 0xff);
        
        // Generate OTP code
        int otp = binary % (int) Math.pow(10, DIGITS);
        
        return String.format("%0" + DIGITS + "d", otp);
    }

    /**
     * Get current time step
     */
    private long getCurrentTimeStep() {
        return Instant.now().getEpochSecond() / PERIOD;
    }

    /**
     * Get time remaining until next time step
     */
    private int getTimeRemaining() {
        return PERIOD - (int) (Instant.now().getEpochSecond() % PERIOD);
    }

    /**
     * Base32 decode (simplified implementation)
     */
    private byte[] base32Decode(String encoded) {
        String base32Chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
        encoded = encoded.toUpperCase().replaceAll("[^A-Z2-7]", "");
        
        if (encoded.length() == 0) {
            return new byte[0];
        }
        
        int padding = 0;
        for (int i = encoded.length() - 1; i >= 0 && encoded.charAt(i) == '='; i--) {
            padding++;
        }
        
        int length = (encoded.length() * 5) / 8 - padding;
        byte[] result = new byte[length];
        
        int buffer = 0;
        int bufferLength = 0;
        int index = 0;
        
        for (char c : encoded.toCharArray()) {
            if (c == '=') break;
            
            buffer = (buffer << 5) | base32Chars.indexOf(c);
            bufferLength += 5;
            
            if (bufferLength >= 8) {
                result[index++] = (byte) ((buffer >> (bufferLength - 8)) & 0xFF);
                bufferLength -= 8;
            }
        }
        
        return result;
    }
}
