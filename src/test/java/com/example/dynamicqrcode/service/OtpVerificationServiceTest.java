package com.example.dynamicqrcode.service;

import com.example.dynamicqrcode.dto.OtpVerificationRequest;
import com.example.dynamicqrcode.dto.OtpVerificationResponse;
import com.example.dynamicqrcode.util.OtpAuthUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class OtpVerificationServiceTest {

    private OtpVerificationService service;
    private OtpAuthUtil util;

    @BeforeEach
    void setup() {
        service = new OtpVerificationService();
        util = new OtpAuthUtil();
    }

    @Test
    void verifyOtpCode_validCurrentWindow_returnsValid() {
        String secret = util.generateSecretKey();
        String token = util.generateTotp(secret);

        OtpVerificationRequest req = new OtpVerificationRequest();
        req.setOtpCode(token);
        req.setSecretKey(secret);

        OtpVerificationResponse res = service.verifyOtpCode(req);
        assertTrue(res.isValid());
        assertEquals(6, res.getCurrentOtpCode().length());
        assertTrue(res.getTimeRemaining() >= 0 && res.getTimeRemaining() <= 30);
    }

    @Test
    void verifyOtpCode_invalidToken_returnsInvalid() {
        String secret = util.generateSecretKey();

        OtpVerificationRequest req = new OtpVerificationRequest();
        req.setOtpCode("000000");
        req.setSecretKey(secret);

        OtpVerificationResponse res = service.verifyOtpCode(req);
        assertFalse(res.isValid());
    }
}


