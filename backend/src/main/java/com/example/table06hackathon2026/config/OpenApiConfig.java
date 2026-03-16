package com.example.table06hackathon2026.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI table06OpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("Table06Hackathon2026 API")
                        .version("v1"));
    }
}

