package com.example.dynamicqrcode.service.api;

import com.example.dynamicqrcode.dto.OtpVerificationRequest;
import com.example.dynamicqrcode.dto.OtpVerificationResponse;

public interface IOtpVerificationService {
    OtpVerificationResponse verifyOtpCode(OtpVerificationRequest request);
}


