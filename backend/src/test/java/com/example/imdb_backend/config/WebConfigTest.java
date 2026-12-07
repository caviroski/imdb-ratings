package com.example.imdb_backend.config;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestClassOrder;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;

class WebConfigTest {

    @Test
    void configuresCorsForApiEndpoints() {
        ExposedCorsRegistry registry = new ExposedCorsRegistry();
        new WebConfig().addCorsMappings(registry);

        Map<String, CorsConfiguration> configurations = registry.configurations();
        CorsConfiguration apiConfiguration = configurations.get("/api/**");

        assertTrue(configurations.containsKey("/api/**"));
        assertNotNull(apiConfiguration);
        assertEquals(List.of("http://localhost:3000"), apiConfiguration.getAllowedOrigins());
        assertEquals(List.of("GET", "POST", "PUT", "DELETE"), apiConfiguration.getAllowedMethods());
        assertEquals(Boolean.TRUE, apiConfiguration.getAllowCredentials());
    }

    @Test
    void doesNotConfigureCorsForNonApiEndpoints() {
        ExposedCorsRegistry registry = new ExposedCorsRegistry();
        new WebConfig().addCorsMappings(registry);

        Map<String, CorsConfiguration> configurations = registry.configurations();

        assertTrue(configurations.isEmpty() || !configurations.containsKey("/non-api/**"));
    }

    @Test
    void doesNotConfigureCorsForRootEndpoint() {
        ExposedCorsRegistry registry = new ExposedCorsRegistry();
        new WebConfig().addCorsMappings(registry);

        Map<String, CorsConfiguration> configurations = registry.configurations();

        assertTrue(configurations.isEmpty() || !configurations.containsKey("/"));
    }

    private static class ExposedCorsRegistry extends CorsRegistry {
        Map<String, CorsConfiguration> configurations() {
            return getCorsConfigurations();
        }
    }
}
