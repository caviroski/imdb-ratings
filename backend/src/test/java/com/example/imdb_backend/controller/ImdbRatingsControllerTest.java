package com.example.imdb_backend.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockMultipartFile;

import com.example.imdb_backend.model.ImdbRating;
import com.example.imdb_backend.repository.ImdbRatingRepository;
import com.example.imdb_backend.service.CountryFillService;
import com.example.imdb_backend.service.ImdbCsvImporter;
import com.example.imdb_backend.dto.ComparisonDTO;

@ExtendWith(MockitoExtension.class)
class ImdbRatingsControllerTest {

    @Mock
    private ImdbCsvImporter imdbCsvImporter;

    @Mock
    private ImdbRatingRepository imdbRatingRepository;

    @Mock
    private CountryFillService countryFillService;

    @InjectMocks
    private ImdbRatingsController controller;

    @Test
    void uploadFileRejectsEmptyUpload() {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "empty.csv",
                "text/csv",
                new byte[0]);

        ResponseEntity<String> response = controller.uploadFile(file);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals("No file uploaded", response.getBody());
        verifyNoInteractions(imdbCsvImporter);
    }

    @Test
    void uploadFileDelegatesCsvToImporter() {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "ratings.csv",
                "text/csv",
                "csv content".getBytes(StandardCharsets.UTF_8));
        when(imdbCsvImporter.importCsv(file)).thenReturn("Successfully imported 1 records from ratings.csv");

        ResponseEntity<String> response = controller.uploadFile(file);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("Successfully imported 1 records from ratings.csv", response.getBody());
        verify(imdbCsvImporter).importCsv(file);
    }

    @Test
    void getAllFileNamesReturnsUniqueSortedDates() {
        ImdbRating first = new ImdbRating();
        first.setContains(List.of("02.07.2025", "01.07.2025"));
        ImdbRating second = new ImdbRating();
        second.setContains(List.of("03.07.2025", "02.07.2025"));
        when(imdbRatingRepository.findAll()).thenReturn(List.of(first, second));

        ResponseEntity<List<String>> response = controller.getAllFileNames();

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(
                List.of("01.07.2025", "02.07.2025", "03.07.2025"),
                response.getBody());
    }

    @Test
    void removeFileDataReturnsNotFoundWhenNoRatingContainsFile() {
        when(imdbRatingRepository.findByContainsContaining("missing.csv"))
                .thenReturn(List.of());

        ResponseEntity<String> response = controller.removeFileData("missing.csv");

        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertEquals("No entries found containing file: missing.csv", response.getBody());
        verify(imdbRatingRepository, never()).save(org.mockito.ArgumentMatchers.any(ImdbRating.class));
    }

    @Test
    void removeFileDataDeletesValuesAndSavesAffectedRatings() {
        ImdbRating rating = new ImdbRating();
        rating.setContains(new java.util.ArrayList<>(List.of("10.07.2025", "11.07.2025")));
        rating.setNumVotes(new java.util.HashMap<>(java.util.Map.of("10.07.2025", 100)));
        rating.setImdbRatings(new java.util.HashMap<>(java.util.Map.of("10.07.2025", 8.5)));
        when(imdbRatingRepository.findByContainsContaining("10.07.2025"))
                .thenReturn(List.of(rating));

        ResponseEntity<String> response = controller.removeFileData("10.07.2025");

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("Cleaned file data from 1 entries for file: 10.07.2025", response.getBody());
        assertEquals(List.of("11.07.2025"), rating.getContains());
        assertFalse(rating.getNumVotes().containsKey("10.07.2025"));
        assertFalse(rating.getImdbRatings().containsKey("10.07.2025"));
        verify(imdbRatingRepository).save(rating);
    }

    @Test
    void postExampleEchoesNamePayload() {
        Map<String, Object> payload = Map.of("name", "Test name");

        ResponseEntity<String> response = controller.postExample(payload);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("Received name: Test name", response.getBody());
    }

    @Test
    void fillAndStopCountryOperationsDelegateToService() {
        ResponseEntity<String> fillResponse = controller.fillMissingCountries();
        ResponseEntity<String> stopResponse = controller.stopFill();

        assertEquals("Batch update finished.", fillResponse.getBody());
        assertEquals("Stop requested.", stopResponse.getBody());
        verify(countryFillService).fillMissingCountries();
        verify(countryFillService).requestStop();
    }

    @Test
    void compareFiltersRatingsBySearchAndCalculatesVoteDifference() {
        ImdbRating matching = new ImdbRating();
        matching.setOriginalTitle("Amelie");
        matching.setYear(2001);
        matching.setDateRated(LocalDate.of(2025, 7, 10));
        matching.setUrl("https://example.com/amelie");
        matching.setNumVotes(new HashMap<>(Map.of(
                "10.07.2025", 100,
                "11.07.2025", 125)));

        ImdbRating notMatching = new ImdbRating();
        notMatching.setOriginalTitle("Alien");
        notMatching.setNumVotes(new HashMap<>(Map.of(
                "10.07.2025", 300,
                "11.07.2025", 400)));

        ImdbRating missingDate = new ImdbRating();
        missingDate.setTitle("Amelie 2");
        missingDate.setNumVotes(new HashMap<>(Map.of("10.07.2025", 50)));

        when(imdbRatingRepository.findAll())
                .thenReturn(List.of(matching, notMatching, missingDate));

        ResponseEntity<List<ComparisonDTO>> response =
                controller.compareVotes("10.07.2025", "11.07.2025", "amelie");

        assertEquals(HttpStatus.OK, response.getStatusCode());
        List<ComparisonDTO> body = Objects.requireNonNull(response.getBody());
        assertEquals(1, body.size());
        ComparisonDTO dto = body.get(0);
        assertEquals("Amelie (2001)", dto.getName());
        assertEquals(100, dto.getFirstDate());
        assertEquals(125, dto.getSecondDate());
        assertEquals(25, dto.getDifference());
        assertEquals("https://example.com/amelie", dto.getLink());
    }

    @Test
    void compareReturnsNoRowsWhenNeitherDateExists() {
        ImdbRating rating = new ImdbRating();
        rating.setNumVotes(new HashMap<>(Map.of("other-date", 100)));
        when(imdbRatingRepository.findAll()).thenReturn(List.of(rating));

        ResponseEntity<List<ComparisonDTO>> response =
                controller.compareVotes("10.07.2025", "11.07.2025", null);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        List<ComparisonDTO> body = Objects.requireNonNull(response.getBody());
        assertTrue(body.isEmpty());
    }

    @Test
    void getCountryCountsMapsCountryAndCount() {
        when(imdbRatingRepository.findMovieCountsByCountry())
                .thenReturn(List.<Object[]>of(
                        new Object[]{"USA", 12L},
                        new Object[]{"France", 7L}));

        ResponseEntity<?> response = controller.getCountryCounts();

        assertEquals(HttpStatus.OK, response.getStatusCode());
        List<?> body = (List<?>) Objects.requireNonNull(response.getBody());
        assertEquals(2, body.size());
        Map<?, ?> usa = (Map<?, ?>) body.get(0);
        Map<?, ?> france = (Map<?, ?>) body.get(1);
        assertEquals("USA", usa.get("country"));
        assertEquals(12, usa.get("count"));
        assertEquals("France", france.get("country"));
        assertEquals(7, france.get("count"));
    }

    @Test
    void getCountryCountsReturnsEmptyListWhenNoData() {
        when(imdbRatingRepository.findMovieCountsByCountry())
                .thenReturn(List.of());

        ResponseEntity<?> response = controller.getCountryCounts();

        assertEquals(HttpStatus.OK, response.getStatusCode());
        List<?> body = (List<?>) Objects.requireNonNull(response.getBody());
        assertTrue(body.isEmpty());
    }

    @Test
    void getCountryCountsReturnsErrorWhenRepositoryFails() {
        when(imdbRatingRepository.findMovieCountsByCountry())
                .thenThrow(new RuntimeException("Database error"));

        ResponseEntity<?> response = controller.getCountryCounts();

        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertEquals("Error retrieving country counts: Database error", response.getBody());
    }

    @Test
    void getCountryCountsReturnsErrorWhenRepositoryReturnsNull() {
        when(imdbRatingRepository.findMovieCountsByCountry())
                .thenReturn(null);

        ResponseEntity<?> response = controller.getCountryCounts();

        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertEquals("Error retrieving country counts: Repository returned null", response.getBody());
    }
}
