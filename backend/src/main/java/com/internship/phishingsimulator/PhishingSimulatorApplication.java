package com.internship.phishingsimulator;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.EnableAspectJAutoProxy;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;

@OpenAPIDefinition(
    info = @Info(
        title = "Phishing Simulator API",
        version = "1.0",
        description = "API documentation for internship project"
    )
)

@SpringBootApplication
@EnableAspectJAutoProxy
public class PhishingSimulatorApplication {
    public static void main(String[] args) {
        SpringApplication.run(PhishingSimulatorApplication.class, args);
    }
}
