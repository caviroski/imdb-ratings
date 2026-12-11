package com.example.imdb_backend.dto;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import java.time.LocalDate;

import org.junit.jupiter.api.Test;

class ComparisonDTOTest {

    @Test
    void storesComparisonValues() {
        ComparisonDTO dto = new ComparisonDTO();
        LocalDate dateRated = LocalDate.of(2026, 12, 7);

        dto.setId(42);
        dto.setDateRated(dateRated);
        dto.setName("Example (2025)");
        dto.setFirstDate(100);
        dto.setSecondDate(125);
        dto.setDifference(25);
        dto.setLink("https://www.imdb.com/title/tt1234567/");

        assertEquals(42, dto.getId());
        assertEquals(dateRated, dto.getDateRated());
        assertEquals("Example (2025)", dto.getName());
        assertEquals(100, dto.getFirstDate());
        assertEquals(125, dto.getSecondDate());
        assertEquals(25, dto.getDifference());
        assertEquals("https://www.imdb.com/title/tt1234567/", dto.getLink());
    }

    @Test
    void hasExpectedDefaultValues() {
        ComparisonDTO dto = new ComparisonDTO();

        assertEquals(0, dto.getId());
        assertNull(dto.getDateRated());
        assertNull(dto.getName());
        assertEquals(0, dto.getFirstDate());
        assertEquals(0, dto.getSecondDate());
        assertEquals(0, dto.getDifference());
        assertNull(dto.getLink());
    }

    @Test
    void canBeConstructedWithAllValues() {
        LocalDate dateRated = LocalDate.of(2026, 12, 7);
        ComparisonDTO dto = new ComparisonDTO(42, dateRated, "Example (2025)", 100, 125, 25, "https://www.imdb.com/title/tt1234567/");

        assertEquals(42, dto.getId());
        assertEquals(dateRated, dto.getDateRated());
        assertEquals("Example (2025)", dto.getName());
        assertEquals(100, dto.getFirstDate());
        assertEquals(125, dto.getSecondDate());
        assertEquals(25, dto.getDifference());
        assertEquals("https://www.imdb.com/title/tt1234567/", dto.getLink());
    }

    @Test
    void canBeConstructedWithNoValues() {
        ComparisonDTO dto = new ComparisonDTO();

        assertEquals(0, dto.getId());
        assertNull(dto.getDateRated());
        assertNull(dto.getName());
        assertEquals(0, dto.getFirstDate());
        assertEquals(0, dto.getSecondDate());
        assertEquals(0, dto.getDifference());
        assertNull(dto.getLink());
    }

    @Test
    void canBeConstructedWithSomeValues() {
        LocalDate dateRated = LocalDate.of(2026, 12, 7);
        ComparisonDTO dto = new ComparisonDTO(42, dateRated, "Example (2025)", 100, 125, 25, null);

        assertEquals(42, dto.getId());
        assertEquals(dateRated, dto.getDateRated());
        assertEquals("Example (2025)", dto.getName());
        assertEquals(100, dto.getFirstDate());
        assertEquals(125, dto.getSecondDate());
        assertEquals(25, dto.getDifference());
        assertNull(dto.getLink());
    }

    @Test
    void canBeConstructedWithNullValues() {
        ComparisonDTO dto = new ComparisonDTO(0, null, null, 0, 0, 0, null);

        assertEquals(0, dto.getId());
        assertNull(dto.getDateRated());
        assertNull(dto.getName());
        assertEquals(0, dto.getFirstDate());
        assertEquals(0, dto.getSecondDate());
        assertEquals(0, dto.getDifference());
        assertNull(dto.getLink());
    }

    @Test
    void canBeConstructedWithNegativeValues() {
        LocalDate dateRated = LocalDate.of(2026, 12, 7);
        ComparisonDTO dto = new ComparisonDTO(-1, dateRated, "Example (2025)", -100, -125, -25, "https://www.imdb.com/title/tt1234567/");

        assertEquals(-1, dto.getId());
        assertEquals(dateRated, dto.getDateRated());
        assertEquals("Example (2025)", dto.getName());
        assertEquals(-100, dto.getFirstDate());
        assertEquals(-125, dto.getSecondDate());
        assertEquals(-25, dto.getDifference());
        assertEquals("https://www.imdb.com/title/tt1234567/", dto.getLink());
    }

    @Test
    void canBeConstructedWithZeroValues() {
        LocalDate dateRated = LocalDate.of(2026, 12, 7);
        ComparisonDTO dto = new ComparisonDTO(0, dateRated, "Example (2025)", 0, 0, 0, "https://www.imdb.com/title/tt1234567/");

        assertEquals(0, dto.getId());
        assertEquals(dateRated, dto.getDateRated());
        assertEquals("Example (2025)", dto.getName());
        assertEquals(0, dto.getFirstDate());
        assertEquals(0, dto.getSecondDate());
        assertEquals(0, dto.getDifference());
        assertEquals("https://www.imdb.com/title/tt1234567/", dto.getLink());
    }

    @Test
    void canBeConstructedWithEmptyStringValues() {
        LocalDate dateRated = LocalDate.of(2026, 12, 7);
        ComparisonDTO dto = new ComparisonDTO(0, dateRated, "", 0, 0, 0, "");

        assertEquals(0, dto.getId());
        assertEquals(dateRated, dto.getDateRated());
        assertEquals("", dto.getName());
        assertEquals(0, dto.getFirstDate());
        assertEquals(0, dto.getSecondDate());
        assertEquals(0, dto.getDifference());
        assertEquals("", dto.getLink());
    }
}
