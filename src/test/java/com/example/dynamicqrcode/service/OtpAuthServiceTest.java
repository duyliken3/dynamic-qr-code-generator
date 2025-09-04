package com.example.dynamicqrcode.service;

import com.example.dynamicqrcode.util.OtpAuthUtil;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.TestPropertySource;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@TestPropertySource(properties = {
    "spring.datasource.url=jdbc:h2:mem:testdb",
    "spring.jpa.hibernate.ddl-auto=create-drop"
})
class OtpAuthServiceTest {

    private final OtpAuthUtil otpAuthService = new OtpAuthUtil();

    @Test
    void testGenerateSecretKey() {
        String secretKey = otpAuthService.generateSecretKey();
        assertNotNull(secretKey);
        assertFalse(secretKey.isEmpty());
        assertTrue(secretKey.length() > 10);
    }

    @Test
    void testGenerateTotp() {
        String secretKey = otpAuthService.generateSecretKey();
        String totp = otpAuthService.generateTotp(secretKey);
        
        assertNotNull(totp);
        assertEquals(6, totp.length());
        assertTrue(totp.matches("\\d{6}"));
    }

    @Test
    void testGenerateOtpAuthUri() {
        String secretKey = otpAuthService.generateSecretKey();
        String uri = otpAuthService.generateOtpAuthUri(secretKey, "test@example.com", "TestApp");
        
        assertNotNull(uri);
        assertTrue(uri.startsWith("otpauth://totp/"));
        assertTrue(uri.contains("secret=" + secretKey));
        assertTrue(uri.contains("issuer=TestApp"));
        assertTrue(uri.contains("algorithm=SHA1"));
        assertTrue(uri.contains("digits=6"));
        assertTrue(uri.contains("period=30"));
    }

    @Test
    void testGetTimeRemaining() {
        int timeRemaining = otpAuthService.getTimeRemaining();
        assertTrue(timeRemaining >= 0);
        assertTrue(timeRemaining <= 30);
    }

    @Test
    void testTotpConsistency() {
        String secretKey = otpAuthService.generateSecretKey();
        long timeStep = otpAuthService.getCurrentTimeStep();
        
        String totp1 = otpAuthService.generateTotp(secretKey, timeStep);
        String totp2 = otpAuthService.generateTotp(secretKey, timeStep);
        
        assertEquals(totp1, totp2);
    }
}
