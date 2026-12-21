package com.example.imdb_backend.service;

import java.util.List;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicBoolean;

import org.springframework.stereotype.Service;

import com.example.imdb_backend.model.ImdbRating;
import com.example.imdb_backend.repository.ImdbRatingRepository;

@Service
public class CountryFillService {

    private final ImdbRatingRepository ratingRepository;
    private final WikidataService wikidataService;

    private final AtomicBoolean stopRequested = new AtomicBoolean();

    public CountryFillService(ImdbRatingRepository ratingRepository, WikidataService wikidataService) {
        this.ratingRepository = ratingRepository;
        this.wikidataService = wikidataService;
    }

    public void fillMissingCountries() {
        if (stopRequested.getAndSet(false)) {
            return;
        }

        try {
            List<ImdbRating> missing = ratingRepository.findByCountryOfOriginIsNull();

            for (ImdbRating movie : missing) {
                if (stopRequested.get()) {
                    System.out.println("Stopping batch update early...");
                    break;
                }

                try {
                    Optional<String> countryOpt = wikidataService
                            .getCountryFromWeb(movie.getTitle(), movie.getYear())
                            .filter(country -> !country.isBlank());

                    if (countryOpt.isPresent()) {
                        String country = countryOpt.get();
                        movie.setCountryOfOrigin(country);
                        ratingRepository.saveAndFlush(movie);
                        System.out.printf("Updated %s (%d) --- %s%n", movie.getTitle(), movie.getYear(), country);
                    } else {
                        System.out.printf("No country found for %s (%d)%n", movie.getTitle(), movie.getYear());
                    }

                    Thread.sleep(1000);
                } catch (Exception e) {
                    System.err.printf("❌ Error updating %s (%d): %s%n",
                        movie.getTitle(), movie.getYear(), e.getMessage());
                }
            }
        } finally {
            stopRequested.set(false);
        }
    }

    public void requestStop() {
        stopRequested.set(true);
    }
}

