package com.example.dynamicqrcode.controller;

import com.example.dynamicqrcode.service.api.IOtpVerificationService;
import com.example.dynamicqrcode.util.OtpAuthUtil;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.TestPropertySource;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(OtpVerificationController.class)
@TestPropertySource(properties = {
        "spring.main.allow-bean-definition-overriding=true",
        "spring.autoconfigure.exclude=org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration,org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration"
})
class OtpVerificationControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private IOtpVerificationService otpVerificationService;

    private final OtpAuthUtil util = new OtpAuthUtil();

    @Test
    void verifyQrEndpoint_returns200() throws Exception {
        when(otpVerificationService.verifyOtpCode(any())).thenAnswer(inv -> {
            var req = (com.example.dynamicqrcode.dto.OtpVerificationRequest) inv.getArgument(0);
            return new com.example.dynamicqrcode.dto.OtpVerificationResponse(false, "OTP code is invalid", "000000", 30);
        });

        mockMvc.perform(get("/api/otp/verify-qr").param("otp", "123456"))
                .andExpect(status().isOk());
    }
}


