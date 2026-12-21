package com.example.imdb_backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withServerError;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import java.util.Optional;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import tools.jackson.databind.ObjectMapper;

class WikidataServiceTest {

    private MockRestServiceServer mockServer;
    private WikidataService service;

    @BeforeEach
    void setUp() {
        RestClient.Builder clientBuilder = RestClient.builder();
        mockServer = MockRestServiceServer.bindTo(clientBuilder).build();
        service = new WikidataService(clientBuilder.build(), new ObjectMapper());
    }

    @AfterEach
    void verifyRequests() {
        mockServer.verify();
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
        mockServer.expect(requestTo(containsString("action=wbsearchentities")))
                .andRespond(withServerError());

        assertEquals(Optional.empty(), service.getCountryFromWeb("Amelie", 2001));
    }

    @Test
    void returnsEmptyWhenWikidataResponseIsMalformed() {
        mockExchange("Not a JSON", null, null);

        assertEquals(Optional.empty(), service.getCountryFromWeb("Amelie", 2001));
    }

    @Test
    void returnsEmptyWhenWikidataResponseIsMissingFields() {
        mockExchange(
                """
                {"search":[{"id":"Q1"}]}
                """,
                null,
                null);

        assertEquals(Optional.empty(), service.getCountryFromWeb("Amelie", 2001));
    }

    @Test
    void returnsEmptyWhenWikidataResponseIsMissingDescription() {
        mockExchange(
                """
                {"search":[{"id":"Q1"}]}
                """,
                null,
                null);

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
        expectResponse("action=wbsearchentities", searchBody);
        if (entityBody != null) {
            expectResponse("/wiki/Special:EntityData/", entityBody);
        }
        if (countryBody != null) {
            expectResponse("action=wbgetentities", countryBody);
        }
    }

    private void expectResponse(String urlPart, String body) {
        mockServer.expect(requestTo(containsString(urlPart)))
                .andRespond(withSuccess(body, MediaType.APPLICATION_JSON));
    }
}
