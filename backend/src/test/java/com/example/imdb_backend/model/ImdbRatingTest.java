package com.example.imdb_backend.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import java.util.Map;

import org.junit.jupiter.api.Test;

class ImdbRatingTest {

    @Test
    void initializesCollectionsForImportedDateData() {
        ImdbRating rating = new ImdbRating();

        assertNotNull(rating.getContains());
        assertNotNull(rating.getNumVotes());
        assertNotNull(rating.getImdbRatings());

        rating.getContains().add("07.12.2026");
        rating.getNumVotes().put("07.12.2026", 1200);
        rating.getImdbRatings().put("07.12.2026", 8.4);

        assertTrue(rating.getContains().contains("07.12.2026"));
        assertEquals(Integer.valueOf(1200), rating.getNumVotes().get("07.12.2026"));
        assertEquals(Double.valueOf(8.4), rating.getImdbRatings().get("07.12.2026"));
    }

    @Test
    void storesRatingMetadata() {
        ImdbRating rating = new ImdbRating();
        rating.setImdbConst("tt1234567");
        rating.setYourRating(9);
        rating.setDateRated(LocalDate.of(2026, 12, 7));
        rating.setTitle("Example title");
        rating.setOriginalTitle("Titre exemple");
        rating.setUrl("https://www.imdb.com/title/tt1234567/");
        rating.setTitleType("movie");
        rating.setRuntimeMinutes(110);
        rating.setYear(2025);
        rating.setGenres("Drama");
        rating.setReleaseDate("2025-01-01");
        rating.setDirectors("Example Director");
        rating.setCountryOfOrigin("France");
        rating.setNumVotes(Map.of("07.12.2026", 1200));
        rating.setImdbRatings(Map.of("07.12.2026", 8.4));

        assertEquals("tt1234567", rating.getImdbConst());
        assertEquals(Integer.valueOf(9), rating.getYourRating());
        assertEquals(LocalDate.of(2026, 12, 7), rating.getDateRated());
        assertEquals("Example title", rating.getTitle());
        assertEquals("Titre exemple", rating.getOriginalTitle());
        assertEquals("https://www.imdb.com/title/tt1234567/", rating.getUrl());
        assertEquals("movie", rating.getTitleType());
        assertEquals(Integer.valueOf(110), rating.getRuntimeMinutes());
        assertEquals(Integer.valueOf(2025), rating.getYear());
        assertEquals("Drama", rating.getGenres());
        assertEquals("2025-01-01", rating.getReleaseDate());
        assertEquals("Example Director", rating.getDirectors());
        assertEquals("France", rating.getCountryOfOrigin());
        assertEquals(Map.of("07.12.2026", 1200), rating.getNumVotes());
        assertEquals(Map.of("07.12.2026", 8.4), rating.getImdbRatings());
    }
}
