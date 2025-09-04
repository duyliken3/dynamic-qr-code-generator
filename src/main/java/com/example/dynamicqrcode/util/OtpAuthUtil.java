package com.example.dynamicqrcode.util;

import org.apache.commons.codec.binary.Base32;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;

public class OtpAuthUtil {

    private static final String HMAC_ALGORITHM = "HmacSHA1";
    private static final int DIGITS = 6;
    private static final int TIME_STEP = 30; // 30 seconds
    private final Base32 base32 = new Base32();

    public String generateSecretKey() {
        byte[] buffer = new byte[20];
        new SecureRandom().nextBytes(buffer);
        return base32.encodeToString(buffer);
    }

    public String generateTotp(String secretKey) {
        long timeIndex = System.currentTimeMillis() / 1000 / TIME_STEP;
        return generateTotp(secretKey, timeIndex);
    }

    public String generateTotp(String secretKey, long timeIndex) {
        try {
            byte[] key = base32.decode(secretKey);
            byte[] time = ByteBuffer.allocate(8).putLong(timeIndex).array();

            Mac mac = Mac.getInstance(HMAC_ALGORITHM);
            SecretKeySpec secretKeySpec = new SecretKeySpec(key, HMAC_ALGORITHM);
            mac.init(secretKeySpec);

            byte[] hash = mac.doFinal(time);
            int offset = hash[hash.length - 1] & 0xf;

            int binary = ((hash[offset] & 0x7f) << 24) |
                        ((hash[offset + 1] & 0xff) << 16) |
                        ((hash[offset + 2] & 0xff) << 8) |
                        (hash[offset + 3] & 0xff);

            int otp = binary % (int) Math.pow(10, DIGITS);
            return String.format("%0" + DIGITS + "d", otp);
        } catch (NoSuchAlgorithmException | InvalidKeyException e) {
            throw new RuntimeException("Error generating TOTP", e);
        }
    }

    public String generateOtpAuthUri(String secretKey, String accountName, String issuer) {
        return String.format("otpauth://totp/%s?secret=%s&issuer=%s&algorithm=SHA1&digits=%d&period=%d",
                accountName, secretKey, issuer, DIGITS, TIME_STEP);
    }

    public long getCurrentTimeStep() {
        return System.currentTimeMillis() / 1000 / TIME_STEP;
    }

    public int getTimeRemaining() {
        long currentTime = System.currentTimeMillis() / 1000;
        return (int) (TIME_STEP - (currentTime % TIME_STEP));
    }
}


