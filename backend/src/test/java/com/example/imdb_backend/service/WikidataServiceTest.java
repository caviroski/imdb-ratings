package com.example.imdb_backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.ObjectMapper;

@ExtendWith(MockitoExtension.class)
class WikidataServiceTest {

    @Mock
    private RestTemplate restTemplate;

    private WikidataService service;

    @BeforeEach
    void setUp() {
        service = new WikidataService(restTemplate, new ObjectMapper());
    }

    @Test
    void returnsCountryForMatchingFilm() {
        mockExchange(
                """
                {"search":[{"id":"Q1","description":"2001 film directed by Jean-Pierre Jeunet"}]}
                """,
                """
                {"entities":{"Q1":{"claims":{"P495":[{"mainsnak":{"datavalue":{"value":{"id":"Q142"}}}}]}}}}
                """,
                """
                {"entities":{"Q142":{"labels":{"en":{"value":"France"}}}}}
                """);

        Optional<String> country = service.getCountryFromWeb("Amelie", 2001);

        assertTrue(country.isPresent());
        assertEquals("France", country.get());
    }

    @Test
    void returnsEmptyWhenSearchHasNoResults() {
        mockExchange("{\"search\":[]}", null, null);

        assertEquals(Optional.empty(), service.getCountryFromWeb("Unknown", 2020));
    }

    @Test
    void returnsEmptyWhenNoFilmMatchesTitleYear() {
        mockExchange(
                """
                {"search":[{"id":"Q2","description":"1999 television series"},{"id":"Q3","description":"2005 film directed by Someone"}]}
                """,
                null,
                null);

        assertEquals(Optional.empty(), service.getCountryFromWeb("Unknown", 2001));
    }

    @Test
    void returnsEmptyWhenFilmHasNoCountryClaim() {
        mockExchange(
                """
                {"search":[{"id":"Q1","description":"2001 film directed by Jean-Pierre Jeunet"}]}
                """,
                """
                {"entities":{"Q1":{"claims":{}}}}
                """,
                null);

        assertEquals(Optional.empty(), service.getCountryFromWeb("Amelie", 2001));
    }

    @Test
    void returnsEmptyWhenCountryLabelIsMissing() {
        mockExchange(
                """
                {"search":[{"id":"Q1","description":"2001 film directed by Jean-Pierre Jeunet"}]}
                """,
                """
                {"entities":{"Q1":{"claims":{"P495":[{"mainsnak":{"datavalue":{"value":{"id":"Q142"}}}}]}}}}
                """,
                """
                {"entities":{"Q142":{"labels":{}}}}
                """);

        assertEquals(Optional.empty(), service.getCountryFromWeb("Amelie", 2001));
    }

    @Test
    void returnsEmptyWhenWikidataRequestFails() {
        when(restTemplate.exchange(
                anyString(),
                eq(HttpMethod.GET),
                any(HttpEntity.class),
                eq(String.class))).thenThrow(new RestClientException("Unavailable"));

        assertEquals(Optional.empty(), service.getCountryFromWeb("Amelie", 2001));
    }

    @Test
    void returnsEmptyWhenWikidataResponseIsMalformed() {
        mockExchange(
                "Not a JSON",
                "Also not a JSON",
                "Still not a JSON");

        assertEquals(Optional.empty(), service.getCountryFromWeb("Amelie", 2001));
    }

    @Test
    void returnsEmptyWhenWikidataResponseIsMissingFields() {
        mockExchange(
                """
                {"search":[{"id":"Q1"}]}
                """,
                """
                {"entities":{"Q1":{"claims":{}}}}
                """,
                """
                {"entities":{"Q142":{}}}
                """);

        assertEquals(Optional.empty(), service.getCountryFromWeb("Amelie", 2001));
    }

    @Test
    void returnsEmptyWhenWikidataResponseIsMissingDescription() {
        mockExchange(
                """
                {"search":[{"id":"Q1"}]}
                """,
                """
                {"entities":{"Q1":{"claims":{"P495":[{"mainsnak":{"datavalue":{"value":{"id":"Q142"}}}}]}}}}
                """,
                """
                {"entities":{"Q142":{"labels":{"en":{"value":"France"}}}}}
                """);

        assertEquals(Optional.empty(), service.getCountryFromWeb("Amelie", 2001));
    }

    @Test
    void returnsEmptyWhenWikidataResponseIsMissingCountryLabel() {
        mockExchange(
                """
                {"search":[{"id":"Q1","description":"2001 film directed by Jean-Pierre Jeunet"}]}
                """,
                """
                {"entities":{"Q1":{"claims":{"P495":[{"mainsnak":{"datavalue":{"value":{"id":"Q142"}}}}]}}}}
                """,
                """
                {"entities":{"Q142":{}}}
                """);

        assertEquals(Optional.empty(), service.getCountryFromWeb("Amelie", 2001));
    }

    @Test
    void returnsEmptyWhenWikidataResponseIsMissingCountryClaim() {
        mockExchange(
                """
                {"search":[{"id":"Q1","description":"2001 film directed by Jean-Pierre Jeunet"}]}
                """,
                """
                {"entities":{"Q1":{"claims":{}}}}
                """,
                null);

        assertEquals(Optional.empty(), service.getCountryFromWeb("Amelie", 2001));
    }

    private void mockExchange(String searchBody, String entityBody, String countryBody) {
        doAnswer(invocation -> {
            String url = invocation.getArgument(0);
            if (url.contains("wbsearchentities")) {
                return ResponseEntity.ok(searchBody);
            }
            if (url.contains("/wiki/Special:EntityData/")) {
                return ResponseEntity.ok(entityBody);
            }
            return ResponseEntity.ok(countryBody);
        }).when(restTemplate).exchange(
                anyString(),
                eq(HttpMethod.GET),
                any(HttpEntity.class),
                eq(String.class));
    }
}
