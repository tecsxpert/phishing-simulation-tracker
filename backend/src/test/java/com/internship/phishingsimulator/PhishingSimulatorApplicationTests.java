package com.internship.phishingsimulator;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
class PhishingSimulatorApplicationTests {

    @Test
    void contextLoads() {
        // Verifies the Spring context starts cleanly with H2 + no Flyway
    }
}
