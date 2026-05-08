package com.internship.phishingsimulator.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    private static final String BEARER_SCHEME = "bearerAuth";

    @Bean
    public OpenAPI openAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Phishing Simulator Tracker API")
                        .version("1.0.0")
                        .description("""
                                REST API for the Phishing Simulator Tracker internship project.

                                **Authentication**: pass the token returned by `POST /auth/login`
                                as a `Bearer` token in the `Authorization` header.

                                **CSV Export**: `GET /users/export` — downloads all active users as a CSV file.

                                **Bulk Import**: `POST /users/upload` — accepts a CSV file (≤ 2 MB) with
                                columns `name` and `email` (first row treated as header).
                                """)
                        .contact(new Contact()
                                .name("Internship Team")
                                .email("admin@test.com")))
                // Global Bearer-token security scheme
                .addSecurityItem(new SecurityRequirement().addList(BEARER_SCHEME))
                .components(new Components()
                        .addSecuritySchemes(BEARER_SCHEME, new SecurityScheme()
                                .name(BEARER_SCHEME)
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                                .description("Paste the token from POST /auth/login")));
    }
}
