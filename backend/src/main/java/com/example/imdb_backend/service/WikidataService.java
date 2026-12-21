package com.example.imdb_backend.service;

import java.nio.charset.StandardCharsets;
import java.util.Optional;

import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Service
public class WikidataService {

    private static final String WIKIDATA_ENTITY_URL =
            "https://www.wikidata.org/wiki/Special:EntityData/%s.json";

    private static final String WIKIDATA_COUNTRY_PROPERTY = 
            "https://www.wikidata.org/w/api.php?action=wbgetentities&ids=%s&props=labels&languages=en&format=json";

    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    private final HttpHeaders headers;

    public WikidataService() {
        this(RestClient.create(), new ObjectMapper());
    }

    public WikidataService(RestClient restClient, ObjectMapper objectMapper) {
        this.restClient = restClient;
        this.objectMapper = objectMapper;
        headers = new HttpHeaders();
        headers.set("User-Agent", "MovieDatabaseApp/1.0 (https://github.com/caviroski/imdb-ratings)");
        headers.set("Accept", "application/json");
        headers.set(HttpHeaders.ACCEPT_CHARSET, StandardCharsets.UTF_8.name());
    }

    public Optional<String> getCountryFromWeb(String title, int year) {
        try {
            String searchUrl = UriComponentsBuilder
                .fromUriString("https://www.wikidata.org/w/api.php")
                .queryParam("action", "wbsearchentities")
                .queryParam("format", "json")
                .queryParam("language", "en")
                .queryParam("search", title)
                .build()
                .toUriString();

            JsonNode searchJson = objectMapper.readTree(getResponseBody(searchUrl));

            if (!searchJson.has("search") || searchJson.get("search").isEmpty()) {
                return Optional.empty();
            }

            String entityId = "";

            int nodeIndex = 0;
            int total = searchJson.get("search").size();
            boolean found = false;
            while (nodeIndex < total) {
                JsonNode descriptionNode = searchJson.get("search").get(nodeIndex).get("description");
                String description = descriptionNode != null && !descriptionNode.isMissingNode() ? descriptionNode.asString() : null;
                if (description != null && 
                        (description.toLowerCase().contains(" film by ") ||
                         description.toLowerCase().contains(" film directed by "))
                        && description.contains(String.valueOf(year))
                    ) {
                    entityId = searchJson.get("search").get(nodeIndex).get("id").asString();
                    found = true;
                    break;
                }

                nodeIndex++;
            }

            if (!found) {
                return Optional.empty();
            }

            String entityUrl = String.format(WIKIDATA_ENTITY_URL, entityId);

            JsonNode entityJson = objectMapper.readTree(getResponseBody(entityUrl));

            // Navigate JSON → claims → P495 (country of origin)
            JsonNode claims = entityJson.at("/entities/" + entityId + "/claims/P495");

            if (claims.isMissingNode() || !claims.isArray() || claims.isEmpty()) {
                return Optional.empty();
            }

            // Get the first country reference (Q-ID)
            String countryId = claims.get(0)
                    .get("mainsnak").get("datavalue").get("value").get("id").asString();

            // 3. Fetch country label
            String countryUrl = String.format(WIKIDATA_COUNTRY_PROPERTY, countryId);
            JsonNode countryJson = objectMapper.readTree(getResponseBody(countryUrl));
            JsonNode countryLabelNode = countryJson.at("/entities/" + countryId + "/labels/en/value");
            String countryLabel = countryLabelNode.isMissingNode() ? null : countryLabelNode.asString();

            return Optional.ofNullable(countryLabel);

        } catch (Exception e) {
            e.printStackTrace();
            return Optional.empty();
        }
    }

    private String getResponseBody(String url) {
        return restClient.get()
                .uri(url)
                .headers(requestHeaders -> requestHeaders.addAll(headers))
                .retrieve()
                .body(String.class);
    }
}
