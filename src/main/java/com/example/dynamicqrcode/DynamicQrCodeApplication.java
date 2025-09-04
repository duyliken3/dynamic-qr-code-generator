package com.example.dynamicqrcode;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class DynamicQrCodeApplication {

    public static void main(String[] args) {
        SpringApplication.run(DynamicQrCodeApplication.class, args);
    }
}
