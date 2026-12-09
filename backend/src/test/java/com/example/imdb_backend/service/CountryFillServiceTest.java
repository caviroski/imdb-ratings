package com.example.imdb_backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.example.imdb_backend.model.ImdbRating;
import com.example.imdb_backend.repository.ImdbRatingRepository;

@ExtendWith(MockitoExtension.class)
class CountryFillServiceTest {

    @Mock
    private ImdbRatingRepository ratingRepository;

    @Mock
    private WikidataService wikidataService;

    private CountryFillService countryFillService;

    @BeforeEach
    void setUp() {
        countryFillService = new CountryFillService(ratingRepository, wikidataService);
    }

    @Test
    void fillsMissingCountryAndFlushesRating() {
        ImdbRating movie = new ImdbRating();
        movie.setTitle("Amelie");
        movie.setYear(2001);
        when(ratingRepository.findByCountryOfOriginIsNull()).thenReturn(List.of(movie));
        when(wikidataService.getCountryFromWeb("Amelie", 2001))
                .thenReturn(Optional.of("France"));

        countryFillService.fillMissingCountries();

        assertEquals("France", movie.getCountryOfOrigin());
        verify(ratingRepository).saveAndFlush(movie);
    }

    @Test
    void doesNotSaveRatingWhenNoCountryIsFound() {
        ImdbRating movie = new ImdbRating();
        movie.setTitle("Unknown Film");
        movie.setYear(2020);
        when(ratingRepository.findByCountryOfOriginIsNull()).thenReturn(List.of(movie));
        when(wikidataService.getCountryFromWeb("Unknown Film", 2020))
                .thenReturn(Optional.empty());

        countryFillService.fillMissingCountries();

        assertNull(movie.getCountryOfOrigin());
        verify(ratingRepository, never()).saveAndFlush(movie);
    }

    @Test
    void doesNothingWhenThereAreNoMissingCountries() {
        when(ratingRepository.findByCountryOfOriginIsNull()).thenReturn(List.of());

        countryFillService.fillMissingCountries();

        verify(ratingRepository, never()).saveAndFlush(org.mockito.ArgumentMatchers.any(ImdbRating.class));
        verify(wikidataService, never())
                .getCountryFromWeb(org.mockito.ArgumentMatchers.anyString(), org.mockito.ArgumentMatchers.anyInt());
    }

    @Test
    void handlesWikidataExceptionWithoutSavingRating() {
        ImdbRating movie = new ImdbRating();
        movie.setTitle("Broken Lookup");
        movie.setYear(2010);
        when(ratingRepository.findByCountryOfOriginIsNull()).thenReturn(List.of(movie));
        when(wikidataService.getCountryFromWeb("Broken Lookup", 2010))
                .thenThrow(new IllegalStateException("Wikidata unavailable"));

        countryFillService.fillMissingCountries();

        assertNull(movie.getCountryOfOrigin());
        verify(ratingRepository, never()).saveAndFlush(movie);
    }

    @Test
    void stopsFillingWhenStopIsRequested() {
        ImdbRating movie1 = new ImdbRating();
        movie1.setTitle("Movie 1");
        movie1.setYear(2000);
        ImdbRating movie2 = new ImdbRating();
        movie2.setTitle("Movie 2");
        movie2.setYear(2001);
        when(ratingRepository.findByCountryOfOriginIsNull()).thenReturn(List.of(movie1, movie2));
        when(wikidataService.getCountryFromWeb("Movie 1", 2000)).thenReturn(Optional.of("Country 1"));
        when(wikidataService.getCountryFromWeb("Movie 2", 2001)).thenReturn(Optional.of("Country 2"));

        countryFillService.requestStop();
        countryFillService.fillMissingCountries();

        assertEquals("Country 1", movie1.getCountryOfOrigin());
        assertNull(movie2.getCountryOfOrigin());
        verify(ratingRepository).saveAndFlush(movie1);
        verify(ratingRepository, never()).saveAndFlush(movie2);
    }

    @Test
    void doesNothingWhenStopIsRequestedBeforeStarting() {
        countryFillService.requestStop();
        countryFillService.fillMissingCountries();

        verify(ratingRepository, never()).findByCountryOfOriginIsNull();
        verify(wikidataService, never())
                .getCountryFromWeb(org.mockito.ArgumentMatchers.anyString(), org.mockito.ArgumentMatchers.anyInt());
    }

    @Test
    void resetsStopRequestAfterFilling() {
        ImdbRating movie1 = new ImdbRating();
        movie1.setTitle("Movie 1");
        movie1.setYear(2000);
        ImdbRating movie2 = new ImdbRating();
        movie2.setTitle("Movie 2");
        movie2.setYear(2001);
        when(ratingRepository.findByCountryOfOriginIsNull()).thenReturn(List.of(movie1, movie2));
        when(wikidataService.getCountryFromWeb("Movie 1", 2000)).thenReturn(Optional.of("Country 1"));
        when(wikidataService.getCountryFromWeb("Movie 2", 2001)).thenReturn(Optional.of("Country 2"));

        countryFillService.requestStop();
        countryFillService.fillMissingCountries();

        assertEquals("Country 1", movie1.getCountryOfOrigin());
        assertNull(movie2.getCountryOfOrigin());
        verify(ratingRepository).saveAndFlush(movie1);
        verify(ratingRepository, never()).saveAndFlush(movie2);

        // Now fill again without requesting stop
        countryFillService.fillMissingCountries();

        assertEquals("Country 2", movie2.getCountryOfOrigin());
        verify(ratingRepository).saveAndFlush(movie2);
    }

    @Test
    void handlesNullCountryValues() {
        ImdbRating movie = new ImdbRating();
        movie.setTitle("Null Country Movie");
        movie.setYear(2022);
        when(ratingRepository.findByCountryOfOriginIsNull()).thenReturn(List.of(movie));
        when(wikidataService.getCountryFromWeb("Null Country Movie", 2022)).thenReturn(Optional.ofNullable(null));

        countryFillService.fillMissingCountries();

        assertNull(movie.getCountryOfOrigin());
        verify(ratingRepository, never()).saveAndFlush(movie);
    }

    @Test
    void handlesEmptyCountryValues() {
        ImdbRating movie = new ImdbRating();
        movie.setTitle("Empty Country Movie");
        movie.setYear(2023);
        when(ratingRepository.findByCountryOfOriginIsNull()).thenReturn(List.of(movie));
        when(wikidataService.getCountryFromWeb("Empty Country Movie", 2023)).thenReturn(Optional.of(""));

        countryFillService.fillMissingCountries();

        assertEquals("", movie.getCountryOfOrigin());
        verify(ratingRepository).saveAndFlush(movie);
    }

    @Test
    void handlesWhitespaceCountryValues() {
        ImdbRating movie = new ImdbRating();
        movie.setTitle("Whitespace Country Movie");
        movie.setYear(2024);
        when(ratingRepository.findByCountryOfOriginIsNull()).thenReturn(List.of(movie));
        when(wikidataService.getCountryFromWeb("Whitespace Country Movie", 2024)).thenReturn(Optional.of("   "));

        countryFillService.fillMissingCountries();

        assertEquals("   ", movie.getCountryOfOrigin());
        verify(ratingRepository).saveAndFlush(movie);
    }
}
