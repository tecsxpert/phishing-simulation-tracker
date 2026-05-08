package com.internship.phishingsimulator.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Tag(name = "Auth", description = "Authentication endpoints")
@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "${app.cors.allowed-origin:http://localhost:5173}")
public class AuthController {

    @Value("${app.admin.email:admin@test.com}")
    private String adminEmail;

    @Value("${app.admin.password}")
    private String adminPassword;

    @Operation(summary = "Login", description = "Authenticates with email and password, returns a bearer token")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Login successful, token returned"),
        @ApiResponse(responseCode = "500", description = "Invalid credentials", content = @Content)
    })
    @PostMapping("/login")
    public Map<String, String> login(@RequestBody Map<String, String> req) {
        String email    = req.get("email");
        String password = req.get("password");

        if (adminEmail.equals(email) && adminPassword.equals(password)) {
            // Token generation should be replaced with JWT in production
            return Map.of("token", "dummy-token-123");
        }

        throw new RuntimeException("Invalid credentials");
    }
}
