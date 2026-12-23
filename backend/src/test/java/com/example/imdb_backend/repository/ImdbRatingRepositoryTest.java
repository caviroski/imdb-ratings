package com.example.imdb_backend.repository;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;

import com.example.imdb_backend.model.ImdbRating;

@DataJpaTest
public class ImdbRatingRepositoryTest {

    @Autowired
    private ImdbRatingRepository repository;

    @Test
    void testFindByCountryOfOriginIsNull() {
        ImdbRating missingCountry = new ImdbRating();
        missingCountry.setImdbConst("tt0000001");
        missingCountry.setTitle("Missing country");

        ImdbRating knownCountry = new ImdbRating();
        knownCountry.setImdbConst("tt0000002");
        knownCountry.setTitle("Known country");
        knownCountry.setCountryOfOrigin("France");

        repository.saveAll(List.of(missingCountry, knownCountry));

        List<ImdbRating> result = repository.findByCountryOfOriginIsNull();

        assertEquals(1, result.size());
        assertEquals("tt0000001", result.get(0).getImdbConst());
    }

    @Test
    void testSaveAndFlush() {
        ImdbRating rating = new ImdbRating();
        rating.setImdbConst("tt0000003");
        rating.setTitle("Persisted title");
        rating.setCountryOfOrigin("Japan");
        rating.setYourRating(9);

        ImdbRating saved = repository.saveAndFlush(rating);

        assertTrue(saved.getId() > 0);
        assertEquals("Persisted title", repository.findById(saved.getId()).orElseThrow().getTitle());
    }

    @Test
    void testFindById() {
        ImdbRating rating = new ImdbRating();
        rating.setImdbConst("tt0000004");
        rating.setTitle("Find by ID title");
        rating.setCountryOfOrigin("Germany");
        rating.setYourRating(8);
        rating.getContains().add("07.12.2026");
        rating.getNumVotes().put("07.12.2026", 1200);
        rating.getImdbRatings().put("07.12.2026", 8.4);

        ImdbRating saved = repository.saveAndFlush(rating);

        ImdbRating found = repository.findById(saved.getId()).orElseThrow();

        assertEquals("Find by ID title", found.getTitle());
        assertEquals("Germany", found.getCountryOfOrigin());
        assertTrue(found.getContains().contains("07.12.2026"));
        assertEquals(Integer.valueOf(1200), found.getNumVotes().get("07.12.2026"));
        assertEquals(Double.valueOf(8.4), found.getImdbRatings().get("07.12.2026"));
    }

    @Test
    void testFindAll() {
        ImdbRating rating1 = new ImdbRating();
        rating1.setImdbConst("tt0000005");
        rating1.setTitle("First title");
        rating1.setCountryOfOrigin("Italy");
        rating1.setYourRating(7);

        ImdbRating rating2 = new ImdbRating();
        rating2.setImdbConst("tt0000006");
        rating2.setTitle("Second title");
        rating2.setCountryOfOrigin("Spain");
        rating2.setYourRating(6);

        repository.saveAll(List.of(rating1, rating2));

        List<ImdbRating> allRatings = repository.findAll();

        assertEquals(2, allRatings.size());
    }

    @Test
    void testDelete() {
        ImdbRating rating = new ImdbRating();
        rating.setImdbConst("tt0000007");
        rating.setTitle("To be deleted");
        rating.setCountryOfOrigin("USA");
        rating.setYourRating(5);

        ImdbRating saved = repository.saveAndFlush(rating);
        Integer id = saved.getId();

        repository.delete(saved);

        assertTrue(repository.findById(id).isEmpty());
    }

    @Test
    void testCount() {
        ImdbRating rating1 = new ImdbRating();
        rating1.setImdbConst("tt0000008");
        rating1.setTitle("Count title 1");
        rating1.setCountryOfOrigin("Canada");
        rating1.setYourRating(4);

        ImdbRating rating2 = new ImdbRating();
        rating2.setImdbConst("tt0000009");
        rating2.setTitle("Count title 2");
        rating2.setCountryOfOrigin("Mexico");
        rating2.setYourRating(3);

        repository.saveAll(List.of(rating1, rating2));

        long count = repository.count();

        assertEquals(2, count);
    }

    @Test
    void testFindByCountryOfOriginIsNotNull() {
        ImdbRating rating1 = new ImdbRating();
        rating1.setImdbConst("tt0000010");
        rating1.setTitle("Non-null country 1");
        rating1.setCountryOfOrigin("Brazil");
        rating1.setYourRating(2);

        ImdbRating rating2 = new ImdbRating();
        rating2.setImdbConst("tt0000011");
        rating2.setTitle("Non-null country 2");
        rating2.setCountryOfOrigin("Argentina");
        rating2.setYourRating(1);

        repository.saveAll(List.of(rating1, rating2));

        List<ImdbRating> result = repository.findByCountryOfOriginIsNotNull();

        assertEquals(2, result.size());
    }

    @Test
    void testFindByTitleAndYear() {
        ImdbRating rating = new ImdbRating();
        rating.setImdbConst("tt0000012");
        rating.setTitle("Unique Title");
        rating.setYear(2021);
        rating.setCountryOfOrigin("UK");
        rating.setYourRating(10);

        repository.saveAndFlush(rating);

        List<ImdbRating> result = repository.findByTitleAndYear("Unique Title", 2021);

        assertEquals(1, result.size());
        assertEquals("tt0000012", result.get(0).getImdbConst());
    }

    @Test
    void testFindByTitleAndYearNotFound() {
        List<ImdbRating> result = repository.findByTitleAndYear("Nonexistent Title", 2022);

        assertTrue(result.isEmpty());
    }

    @Test
    void testFindByTitleAndYearMultipleResults() {
        ImdbRating rating1 = new ImdbRating();
        rating1.setImdbConst("tt0000013");
        rating1.setTitle("Duplicate Title");
        rating1.setYear(2023);
        rating1.setCountryOfOrigin("Australia");
        rating1.setYourRating(5);

        ImdbRating rating2 = new ImdbRating();
        rating2.setImdbConst("tt0000014");
        rating2.setTitle("Duplicate Title");
        rating2.setYear(2023);
        rating2.setCountryOfOrigin("New Zealand");
        rating2.setYourRating(6);

        repository.saveAll(List.of(rating1, rating2));

        List<ImdbRating> result = repository.findByTitleAndYear("Duplicate Title", 2023);

        assertEquals(2, result.size());
    }

    @Test
    void testFindByTitleAndYearWithNullYear() {
        ImdbRating rating = new ImdbRating();
        rating.setImdbConst("tt0000015");
        rating.setTitle("Null Year Title");
        rating.setCountryOfOrigin("India");
        rating.setYourRating(7);

        repository.saveAndFlush(rating);

        List<ImdbRating> result = repository.findByTitleAndYear("Null Year Title", null);

        assertEquals(1, result.size());
        assertEquals("tt0000015", result.get(0).getImdbConst());
    }

    @Test
    void testFindByTitleAndYearWithNullTitle() {
        ImdbRating rating = new ImdbRating();
        rating.setImdbConst("tt0000016");
        rating.setYear(2024);
        rating.setCountryOfOrigin("South Korea");
        rating.setYourRating(8);

        repository.saveAndFlush(rating);

        List<ImdbRating> result = repository.findByTitleAndYear(null, 2024);

        assertEquals(1, result.size());
        assertEquals("tt0000016", result.get(0).getImdbConst());
    }

    @Test
    void testFindByTitleAndYearWithNullTitleAndYear() {
        ImdbRating rating = new ImdbRating();
        rating.setImdbConst("tt0000017");
        rating.setCountryOfOrigin("Russia");
        rating.setYourRating(9);

        repository.saveAndFlush(rating);

        List<ImdbRating> result = repository.findByTitleAndYear(null, null);

        assertEquals(1, result.size());
        assertEquals("tt0000017", result.get(0).getImdbConst());
    }

    @Test
    void testFindByTitleAndYearWithNoMatchingResults() {
        ImdbRating rating = new ImdbRating();
        rating.setImdbConst("tt0000018");
        rating.setTitle("Some Title");
        rating.setYear(2025);
        rating.setCountryOfOrigin("France");
        rating.setYourRating(10);

        repository.saveAndFlush(rating);

        List<ImdbRating> result = repository.findByTitleAndYear("Nonexistent Title", 2026);

        assertTrue(result.isEmpty());
    }
}
