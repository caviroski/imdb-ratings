package com.example.imdb_backend.dto;

import java.time.LocalDate;

public class ComparisonDTO {
    private int id;
    private LocalDate dateRated;
    private String name;
    private int firstDate;
    private int secondDate;
    private int difference;
    private String link;

    public ComparisonDTO() {
    }

    public ComparisonDTO(int id, LocalDate dateRated, String name, int firstDate,
                         int secondDate, int difference, String link) {
        this.id = id;
        this.dateRated = dateRated;
        this.name = name;
        this.firstDate = firstDate;
        this.secondDate = secondDate;
        this.difference = difference;
        this.link = link;
    }

    // Getters and setters
    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public LocalDate getDateRated() { return dateRated; }
    public void setDateRated(LocalDate dateRated) { this.dateRated = dateRated; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public int getFirstDate() { return firstDate; }
    public void setFirstDate(int firstDate) { this.firstDate = firstDate; }

    public int getSecondDate() { return secondDate; }
    public void setSecondDate(int secondDate) { this.secondDate = secondDate; }

    public int getDifference() { return difference; }
    public void setDifference(int difference) { this.difference = difference; }

    public String getLink() { return link; }
    public void setLink(String link) { this.link = link; }
}
