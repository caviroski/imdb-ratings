package com.example.imdb_backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.nio.charset.StandardCharsets;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;

import com.example.imdb_backend.model.ImdbRating;
import com.example.imdb_backend.repository.ImdbRatingRepository;

@ExtendWith(MockitoExtension.class)
class ImdbCsvImporterTest {

    @Mock
    private ImdbRatingRepository imdbRatingRepository;

    @InjectMocks
    private ImdbCsvImporter importer;

    @Test
    void importCsvPreservesUtf8Titles() {
        String csv = """
                Const,Your Rating,Date Rated,Title,Original Title,URL,Title Type,IMDb Rating,Runtime,Year,Genres,Num Votes,Release Date,Directors
                tt1234567,8,2025-01-02,Lancôme,Lancôme,https://www.imdb.com/title/tt1234567/,movie,7.5,90,2024,Drama,100,2024-01-01,Director
                """;
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "01.02.2025.csv",
                "text/csv",
                csv.getBytes(StandardCharsets.UTF_8));
        when(imdbRatingRepository.findByImdbConst("tt1234567")).thenReturn(null);

        importer.importCsv(file);

        ArgumentCaptor<ImdbRating> ratingCaptor = ArgumentCaptor.forClass(ImdbRating.class);
        verify(imdbRatingRepository).save(ratingCaptor.capture());
        assertEquals("Lancôme", ratingCaptor.getValue().getTitle());
        assertEquals("Lancôme", ratingCaptor.getValue().getOriginalTitle());
    }

    @Test
    void reimportCorrectsPreviouslyMojibakedTitles() {
        String csv = """
                Const,Your Rating,Date Rated,Title,Original Title,URL,Title Type,IMDb Rating,Runtime,Year,Genres,Num Votes,Release Date,Directors
                tt1234567,8,2025-01-02,Lancôme,Lancôme,https://www.imdb.com/title/tt1234567/,movie,7.5,90,2024,Drama,100,2024-01-01,Director
                """;
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "01.02.2025.csv",
                "text/csv",
                csv.getBytes(StandardCharsets.UTF_8));
        ImdbRating existingRating = new ImdbRating();
        existingRating.setImdbConst("tt1234567");
        existingRating.setTitle("LancÃ´me");
        existingRating.setOriginalTitle("LancÃ´me");
        when(imdbRatingRepository.findByImdbConst("tt1234567")).thenReturn(existingRating);

        importer.importCsv(file);

        assertEquals("Lancôme", existingRating.getTitle());
        assertEquals("Lancôme", existingRating.getOriginalTitle());
        verify(imdbRatingRepository).save(existingRating);
    }

    @Test
    void rejectsFileWithoutCsvExtension() {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "ratings.txt",
                "text/plain",
                "not a csv".getBytes(StandardCharsets.UTF_8));

        String result = importer.importCsv(file);

        assertEquals("Invalid file name.", result);
        verifyNoInteractions(imdbRatingRepository);
    }

    @Test
    void importsAllMappedFieldsForNewRating() {
        String csv = """
                Const,Your Rating,Date Rated,Title,Original Title,URL,Title Type,IMDb Rating,Runtime,Year,Genres,Num Votes,Release Date,Directors
                tt7654321,9,2025-03-14,"Amélie, from Montmartre","Le Fabuleux Destin d'Amélie Poulain",https://www.imdb.com/title/tt7654321/,movie,8.3,122,2001,"Comedy, Romance",248000,2001-04-25,Jean-Pierre Jeunet
                """;
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "14.03.2025.csv",
                "text/csv",
                csv.getBytes(StandardCharsets.UTF_8));
        when(imdbRatingRepository.findByImdbConst("tt7654321")).thenReturn(null);

        String result = importer.importCsv(file);

        ArgumentCaptor<ImdbRating> ratingCaptor = ArgumentCaptor.forClass(ImdbRating.class);
        verify(imdbRatingRepository).save(ratingCaptor.capture());
        ImdbRating saved = ratingCaptor.getValue();
        assertEquals("tt7654321", saved.getImdbConst());
        assertEquals("Amélie, from Montmartre", saved.getTitle());
        assertEquals("Le Fabuleux Destin d'Amélie Poulain", saved.getOriginalTitle());
        assertEquals(Integer.valueOf(9), saved.getYourRating());
        assertEquals("https://www.imdb.com/title/tt7654321/", saved.getUrl());
        assertEquals("movie", saved.getTitleType());
        assertEquals(Integer.valueOf(122), saved.getRuntimeMinutes());
        assertEquals(Integer.valueOf(2001), saved.getYear());
        assertEquals("Comedy, Romance", saved.getGenres());
        assertEquals("2001-04-25", saved.getReleaseDate());
        assertEquals("Jean-Pierre Jeunet", saved.getDirectors());
        assertEquals(Integer.valueOf(248000), saved.getNumVotes().get("14.03.2025"));
        assertEquals(Double.valueOf(8.3), saved.getImdbRatings().get("14.03.2025"));
        assertTrue(saved.getContains().contains("14.03.2025"));
        assertEquals("Successfully imported 1 records from 14.03.2025.csv", result);
    }

    @Test
    void handlesInvalidNumericValuesAndSkipsIncompleteRows() {
        String csv = """
                Const,Your Rating,Date Rated,Title,Original Title,URL,Title Type,IMDb Rating,Runtime,Year,Genres,Num Votes,Release Date,Directors
                incomplete,row
                tt9876543,not-a-number,2025-04-01,Test Title,Test Original,https://example.com,title,null,unknown,unknown,Drama,unknown,2025-04-01,Test Director
                """;
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "01.04.2025.csv",
                "text/csv",
                csv.getBytes(StandardCharsets.UTF_8));
        when(imdbRatingRepository.findByImdbConst("tt9876543")).thenReturn(null);

        String result = importer.importCsv(file);

        ArgumentCaptor<ImdbRating> ratingCaptor = ArgumentCaptor.forClass(ImdbRating.class);
        verify(imdbRatingRepository).save(ratingCaptor.capture());
        ImdbRating saved = ratingCaptor.getValue();
        assertNull(saved.getYourRating());
        assertNull(saved.getRuntimeMinutes());
        assertNull(saved.getYear());
        assertNull(saved.getNumVotes().get("01.04.2025"));
        assertEquals(Double.valueOf(0.0), saved.getImdbRatings().get("01.04.2025"));
        assertEquals("Successfully imported 1 records from 01.04.2025.csv", result);
    }

    @Test
    void reimportDoesNotDuplicateFileDateAndUpdatesDateSpecificValues() {
        String csv = """
                Const,Your Rating,Date Rated,Title,Original Title,URL,Title Type,IMDb Rating,Runtime,Year,Genres,Num Votes,Release Date,Directors
                tt1234567,10,2025-05-10,Updated Title,Updated Original,https://example.com,movie,9.1,100,2020,Drama,321,2020-01-01,Director
                """;
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "10.05.2025.csv",
                "text/csv",
                csv.getBytes(StandardCharsets.UTF_8));
        ImdbRating existingRating = new ImdbRating();
        existingRating.setImdbConst("tt1234567");
        existingRating.getContains().add("10.05.2025");
        existingRating.getNumVotes().put("10.05.2025", 100);
        existingRating.getImdbRatings().put("10.05.2025", 8.0);
        when(imdbRatingRepository.findByImdbConst("tt1234567")).thenReturn(existingRating);

        importer.importCsv(file);

        assertEquals(1, existingRating.getContains().size());
        assertEquals(Integer.valueOf(321), existingRating.getNumVotes().get("10.05.2025"));
        assertEquals(Double.valueOf(9.1), existingRating.getImdbRatings().get("10.05.2025"));
        assertEquals("Updated Title", existingRating.getTitle());
        assertEquals("Updated Original", existingRating.getOriginalTitle());
        verify(imdbRatingRepository).save(existingRating);
    }

    @Test
    void importsZeroRecordsWhenCsvHasOnlyTheHeader() {
        String csv = """
                Const,Your Rating,Date Rated,Title,Original Title,URL,Title Type,IMDb Rating,Runtime,Year,Genres,Num Votes,Release Date,Directors
                """;
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "header-only.csv",
                "text/csv",
                csv.getBytes(StandardCharsets.UTF_8));

        String result = importer.importCsv(file);

        assertEquals("Successfully imported 0 records from header-only.csv", result);
        verifyNoInteractions(imdbRatingRepository);
    }

    @Test
    void treatsEmptyOrNullImdbRatingAsZero() {
        String csv = """
                Const,Your Rating,Date Rated,Title,Original Title,URL,Title Type,IMDb Rating,Runtime,Year,Genres,Num Votes,Release Date,Directors
                tt1111111,7,2025-06-01,Empty Rating,Empty Rating,https://example.com,title,,100,2020,Drama,10,2020-01-01,Director
                tt2222222,7,2025-06-01,Null Rating,Null Rating,https://example.com,title,null,100,2020,Drama,20,2020-01-01,Director
                """;
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "06.2025.csv",
                "text/csv",
                csv.getBytes(StandardCharsets.UTF_8));
        when(imdbRatingRepository.findByImdbConst("tt1111111")).thenReturn(null);
        when(imdbRatingRepository.findByImdbConst("tt2222222")).thenReturn(null);

        String result = importer.importCsv(file);

        ArgumentCaptor<ImdbRating> ratingCaptor = ArgumentCaptor.forClass(ImdbRating.class);
        verify(imdbRatingRepository, org.mockito.Mockito.times(2)).save(ratingCaptor.capture());
        assertEquals(
                Double.valueOf(0.0),
                ratingCaptor.getAllValues().get(0).getImdbRatings().get("06.2025"));
        assertEquals(
                Double.valueOf(0.0),
                ratingCaptor.getAllValues().get(1).getImdbRatings().get("06.2025"));
        assertEquals("Successfully imported 2 records from 06.2025.csv", result);
    }

    @Test
    void handlesDuplicateRowsInOneCsvBySavingLatestValues() {
        String csv = """
                Const,Your Rating,Date Rated,Title,Original Title,URL,Title Type,IMDb Rating,Runtime,Year,Genres,Num Votes,Release Date,Directors
                tt3333333,6,2025-07-01,First Title,First Original,https://example.com,movie,7.0,90,2019,Drama,100,2019-01-01,Director
                tt3333333,8,2025-07-02,Second Title,Second Original,https://example.com,movie,8.5,95,2020,Drama,150,2020-01-01,Director
                """;
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "02.07.2025.csv",
                "text/csv",
                csv.getBytes(StandardCharsets.UTF_8));
        ImdbRating existingRating = new ImdbRating();
        existingRating.setImdbConst("tt3333333");
        when(imdbRatingRepository.findByImdbConst("tt3333333")).thenReturn(existingRating);

        String result = importer.importCsv(file);

        ArgumentCaptor<ImdbRating> ratingCaptor = ArgumentCaptor.forClass(ImdbRating.class);
        verify(imdbRatingRepository, org.mockito.Mockito.times(2)).save(ratingCaptor.capture());
        assertEquals("Second Title", existingRating.getTitle());
        assertEquals("Second Original", existingRating.getOriginalTitle());
        assertEquals(Integer.valueOf(150), existingRating.getNumVotes().get("02.07.2025"));
        assertEquals(Double.valueOf(8.5), existingRating.getImdbRatings().get("02.07.2025"));
        assertEquals("Successfully imported 2 records from 02.07.2025.csv", result);
    }

    @Test
    void returnsErrorMessageForMalformedDate() {
        String csv = """
                Const,Your Rating,Date Rated,Title,Original Title,URL,Title Type,IMDb Rating,Runtime,Year,Genres,Num Votes,Release Date,Directors
                tt4444444,8,not-a-date,Broken Title,Broken Original,https://example.com,movie,7.5,90,2020,Drama,100,2020-01-01,Director
                """;
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "03.07.2025.csv",
                "text/csv",
                csv.getBytes(StandardCharsets.UTF_8));
        when(imdbRatingRepository.findByImdbConst("tt4444444")).thenReturn(null);

        String result = importer.importCsv(file);

        assertTrue(result.startsWith("Error importing CSV: "));
        verify(imdbRatingRepository, org.mockito.Mockito.never()).save(org.mockito.ArgumentMatchers.any(ImdbRating.class));
    }
}
