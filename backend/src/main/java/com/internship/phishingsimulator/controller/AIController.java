package com.internship.phishingsimulator.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.parameters.RequestBody;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Tag(name = "AI", description = "AI assistant endpoint")
@RestController
@RequestMapping("/ai")
@CrossOrigin(origins = "http://localhost:5173")
public class AIController {

    @Operation(
        summary = "Ask the AI assistant",
        description = "Sends a prompt to the AI and returns a response. Currently a stub that echoes the prompt.",
        requestBody = @RequestBody(
            required = true,
            content = @Content(
                mediaType = "application/json",
                schema = @Schema(example = "{\"prompt\": \"How many users are active?\"}")
            )
        )
    )
    @ApiResponse(responseCode = "200", description = "AI response returned")
    @ApiResponse(responseCode = "400", description = "Empty prompt supplied", content = @Content)
    @PostMapping
    public Map<String, String> askAI(@org.springframework.web.bind.annotation.RequestBody Map<String, String> body) {

        String prompt = body.get("prompt");

        if (prompt == null || prompt.isEmpty()) {
            return Map.of("response", "Please enter a prompt");
        }

        return Map.of("response", "AI says: " + prompt);
    }
}