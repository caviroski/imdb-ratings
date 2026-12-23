package com.example.imdb_backend.service;

import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.ResolverStyle;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.opencsv.CSVReader;

import com.example.imdb_backend.model.ImdbRating;
import com.example.imdb_backend.repository.ImdbRatingRepository;

@Service
public class ImdbCsvImporter {

    @Autowired
    private ImdbRatingRepository imdbRatingRepository;

    private static final DateTimeFormatter IMDB_DATE_FORMATTER = DateTimeFormatter
            .ofPattern("uuuu-MM-dd")
            .withResolverStyle(ResolverStyle.STRICT);

    @Transactional
    public String importCsv(MultipartFile file) {
        String filename = file.getOriginalFilename();
        if (filename == null || !filename.toLowerCase(Locale.ROOT).endsWith(".csv")) {
            return "Invalid file name.";
        }

        String fileDate = filename.substring(0, filename.length() - ".csv".length()).trim();

        try (CSVReader reader = new CSVReader(
                new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            reader.readNext();

            List<String[]> rows = new ArrayList<>();
            String[] line;
            while ((line = reader.readNext()) != null) {
                if (line.length < 14) continue;
                if (line[0] == null || line[0].isBlank()) continue;
                parseLocalDate(line[2]);
                rows.add(line);
            }

            int importedCount = 0;

            for (String[] row : rows) {
                line = row;
                String imdbConst = line[0];

                ImdbRating ratingEntity = imdbRatingRepository.findByImdbConst(imdbConst);
                if (ratingEntity == null) {
                    ratingEntity = new ImdbRating();
                    ratingEntity.setImdbConst(imdbConst);
                }

                ratingEntity.setYourRating(parseInt(line[1]));
                ratingEntity.setDateRated(parseLocalDate(line[2]));
                ratingEntity.setTitle(line[3]);
                ratingEntity.setOriginalTitle(line[4]);
                ratingEntity.setUrl(line[5]);
                ratingEntity.setTitleType(line[6]);
                ratingEntity.setRuntimeMinutes(parseInt(line[8]));
                ratingEntity.setYear(parseInt(line[9]));
                ratingEntity.setGenres(line[10]);
                ratingEntity.setReleaseDate(line[12]);
                ratingEntity.setDirectors(line[13]);

                if (ratingEntity.getContains() == null) {
                    ratingEntity.setContains(new java.util.ArrayList<>());
                }
                if (!ratingEntity.getContains().contains(fileDate)) {
                    ratingEntity.getContains().add(fileDate);
                }

                if (ratingEntity.getNumVotes() == null) {
                    ratingEntity.setNumVotes(new java.util.HashMap<>());
                }
                if (ratingEntity.getImdbRatings() == null) {
                    ratingEntity.setImdbRatings(new java.util.HashMap<>());
                }
                ratingEntity.getNumVotes().put(fileDate, parseInt(line[11]));
                ratingEntity.getImdbRatings().put(fileDate, parseDouble(line[7]));

                imdbRatingRepository.save(ratingEntity);
                importedCount++;
            }

            return "Successfully imported " + importedCount + " records from " + filename;

        } catch (Exception e) {
            return "Error importing CSV: " + e.getMessage();
        }
    }

    private Integer parseInt(String val) {
        try {
            if (val == null || val.isBlank()) return null;
            return Integer.parseInt(val);
        } catch (Exception e) {
            return null;
        }
    }

    private double parseDouble(String val) {
        try {
            if (val == null || val.isBlank() || val.equalsIgnoreCase("null")) return 0.0;
            return Double.parseDouble(val.trim());
        } catch (NumberFormatException e) {
            return 0.0;
        }
    }

    private LocalDate parseLocalDate(String val) {
        if (val == null || val.isBlank()) return null;
        return LocalDate.parse(val.trim(), IMDB_DATE_FORMATTER);
    }
    
}
