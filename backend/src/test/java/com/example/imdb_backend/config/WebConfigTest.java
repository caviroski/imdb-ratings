package com.example.imdb_backend.config;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Map;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;
import org.springframework.web.servlet.config.annotation.CorsRegistry;

class WebConfigTest {

    private static final String ALLOWED_ORIGIN = "http://localhost:3000";

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        ExposedCorsRegistry registry = new ExposedCorsRegistry();
        new WebConfig().addCorsMappings(registry);

        UrlBasedCorsConfigurationSource corsSource = new UrlBasedCorsConfigurationSource();
        registry.configurations().forEach(corsSource::registerCorsConfiguration);
        mockMvc = MockMvcBuilders.standaloneSetup(new TestEndpoint())
                .addFilters(new CorsFilter(corsSource))
                .build();
    }

    @Test
    void configuresCorsForApiEndpoints() throws Exception {
        mockMvc.perform(options("/api/test")
                        .header(HttpHeaders.ORIGIN, ALLOWED_ORIGIN)
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "GET"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, ALLOWED_ORIGIN))
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_CREDENTIALS, "true"))
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_METHODS, containsString("GET")))
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_METHODS, containsString("POST")))
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_METHODS, containsString("PUT")))
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_METHODS, containsString("DELETE")));
    }

    @Test
    void doesNotConfigureCorsForNonApiEndpoints() throws Exception {
        assertNoCorsHeader("/non-api/test");
    }

    @Test
    void doesNotConfigureCorsForRootEndpoint() throws Exception {
        assertNoCorsHeader("/");
    }

    @Test
    void doesNotConfigureCorsForOtherEndpoints() throws Exception {
        assertNoCorsHeader("/other/test");
    }

    @Test
    void doesNotConfigureCorsForStaticResources() throws Exception {
        assertNoCorsHeader("/static/app.css");
    }

    @Test
    void doesNotConfigureCorsForErrorEndpoint() throws Exception {
        assertNoCorsHeader("/error");
    }

    @Test
    void doesNotConfigureCorsForActuatorEndpoints() throws Exception {
        assertNoCorsHeader("/actuator/health");
    }

    @Test
    void doesNotConfigureCorsForSwaggerEndpoints() throws Exception {
        assertNoCorsHeader("/swagger-ui/index.html");
        assertNoCorsHeader("/v3/api-docs");
    }

    @Test
    void doesNotConfigureCorsForFavicon() throws Exception {
        assertNoCorsHeader("/favicon.ico");
    }

    @Test
    void doesNotConfigureCorsForRobotsTxt() throws Exception {
        assertNoCorsHeader("/robots.txt");
    }

    @Test
    void doesNotConfigureCorsForSitemapXml() throws Exception {
        assertNoCorsHeader("/sitemap.xml");
    }

    @Test
    void manifestJsonRequestDoesNotReceiveCorsHeaders() throws Exception {
        assertNoCorsHeader("/manifest.json");
    }

    @Test
    void doesNotConfigureCorsForServiceWorkerJs() throws Exception {
        assertNoCorsHeader("/service-worker.js");
    }

    @Test
    void doesNotConfigureCorsForOtherStaticFiles() throws Exception {
        assertNoCorsHeader("/assets/app.css");
        assertNoCorsHeader("/assets/app.js");
        assertNoCorsHeader("/assets/logo.png");
        assertNoCorsHeader("/assets/photo.jpg");
        assertNoCorsHeader("/assets/photo.jpeg");
        assertNoCorsHeader("/assets/animation.gif");
        assertNoCorsHeader("/assets/icon.svg");
    }

    @Test
    void doesNotConfigureCorsForApiDocs() throws Exception {
        assertNoCorsHeader("/api-docs");
        assertNoCorsHeader("/api-docs/swagger-config");
    }

    @Test
    void doesNotConfigureCorsForWebjars() throws Exception {
        assertNoCorsHeader("/webjars/some-library/some-file.js");
    }

    @Test
    void doesNotConfigureCorsForH2Console() throws Exception {
        assertNoCorsHeader("/h2-console");
        assertNoCorsHeader("/h2-console/login.do");
        assertNoCorsHeader("/h2-console/console.css");
    }

    @Test
    void doesNotConfigureCorsForOtherFrameworkEndpoints() throws Exception {
        assertNoCorsHeader("/actuator/prometheus");
        assertNoCorsHeader("/actuator/metrics");
        assertNoCorsHeader("/actuator/loggers");
        assertNoCorsHeader("/actuator/threaddump");
    }

    @Test
    void doesNotConfigureCorsForOtherFrameworkEndpointsWithPathVariables() throws Exception {
        assertNoCorsHeader("/actuator/loggers/some-logger");
        assertNoCorsHeader("/actuator/metrics/some-metric");
    }

    @Test
    void doesNotConfigureCorsForOtherFrameworkEndpointsWithQueryParameters() throws Exception {
        assertNoCorsHeader("/actuator/metrics/some-metric?tag=some-tag");
        assertNoCorsHeader("/actuator/loggers/some-logger?level=DEBUG");
    }

    @Test
    void doesNotConfigureCorsForOtherFrameworkEndpointsWithPathVariablesAndQueryParameters() throws Exception {
        assertNoCorsHeader("/actuator/metrics/some-metric?tag=some-tag");
        assertNoCorsHeader("/actuator/loggers/some-logger?level=DEBUG");
    }

    @Test
    void doesNotConfigureCorsForOtherFrameworkEndpointsWithPathVariablesAndQueryParametersAndFragments() throws Exception {
        assertNoCorsHeader("/actuator/metrics/some-metric?tag=some-tag#fragment");
        assertNoCorsHeader("/actuator/loggers/some-logger?level=DEBUG#fragment");
    }

    private void assertNoCorsHeader(String path) throws Exception {
        mockMvc.perform(get(path).header(HttpHeaders.ORIGIN, ALLOWED_ORIGIN))
                .andExpect(status().isOk())
                .andExpect(header().doesNotExist(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN));
    }

    private static class ExposedCorsRegistry extends CorsRegistry {
        Map<String, CorsConfiguration> configurations() {
            return getCorsConfigurations();
        }
    }

    @RestController
    private static class TestEndpoint {
        @GetMapping("/**")
        String getEndpoint() {
            return "ok";
        }
    }
}
