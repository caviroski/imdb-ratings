describe("Statistics", () => {
  beforeEach(() => {
    cy.intercept("GET", "**/api/imdb-ratings/file-names", ["14.05.2025", "25.09.2025"]);
    cy.intercept("GET", "**/api/imdb-ratings/yearly-average*", [
      { id: 1, year: 2020, avgRating: 8.1, itemsNum: 12 },
    ]);
    cy.intercept("GET", "**/api/imdb-ratings/title-type-count*", [
      { id: 1, titleType: "movie", count: 25 },
    ]);
    cy.intercept("GET", "**/api/imdb-ratings/genre-stats*", [
      { id: 1, genre: "Drama", count: 18, avgRating: 7.8 },
    ]);
  });

  it("loads all three statistics grids after selecting a date", () => {
    cy.visit("/rating-statistics");

    cy.get('[aria-labelledby="select-label"][role="combobox"]').click();
    cy.contains('[role="option"]', "25.09.2025").click();

    cy.contains("Every years items average rating").should("be.visible");
    cy.contains("How many items are from every type").should("be.visible");
    cy.contains("Every genre average rating").should("be.visible");
    cy.get('[data-testid="yearly-average-grid"]').should("be.visible");
    cy.get('[data-testid="title-type-counts-grid"]').should("be.visible");
    cy.get('[data-testid="genre-stats-grid"]').should("be.visible");

    cy.get('[data-testid="yearly-average-grid"]').contains("2020").should("be.visible");
    cy.get('[data-testid="title-type-counts-grid"]').contains("movie").should("be.visible");
    cy.get('[data-testid="genre-stats-grid"]').contains("Drama").should("be.visible");
  });

  it("requests unfiltered statistics when an empty date is selected", () => {
    cy.intercept("GET", "**/api/imdb-ratings/file-names", ["", "14.05.2025"]);
    cy.intercept("GET", "**/api/imdb-ratings/title-type-count", []).as("unfilteredTitleTypes");
    cy.intercept("GET", "**/api/imdb-ratings/genre-stats", []).as("unfilteredGenres");

    cy.visit("/rating-statistics");
    cy.get('[aria-labelledby="select-label"][role="combobox"]').click();
    cy.contains('[role="option"]', "14.05.2025").click();
    cy.get('[aria-labelledby="select-label"][role="combobox"]').click();
    cy.get('[role="option"]').first().click();

    cy.wait("@unfilteredTitleTypes").its("request.url").should("not.include", "fromDate=");
    cy.wait("@unfilteredGenres").its("request.url").should("not.include", "cutoffDate=");
  });

  it("shows an error if yearly average data fails", () => {
    cy.intercept("GET", "**/api/imdb-ratings/yearly-average*", {
      statusCode: 500,
      body: { message: "failure" },
    });
    cy.intercept("GET", "**/api/imdb-ratings/title-type-count*", []);
    cy.intercept("GET", "**/api/imdb-ratings/genre-stats*", []);

    cy.visit("/rating-statistics");
    cy.get('[aria-labelledby="select-label"][role="combobox"]').click();
    cy.contains('[role="option"]', "25.09.2025").click();

    cy.contains("Fetch yearly avarage").should("be.visible");
  });

  it("shows an error if title type counts data fails", () => {
    cy.intercept("GET", "**/api/imdb-ratings/yearly-average*", []);
    cy.intercept("GET", "**/api/imdb-ratings/title-type-count*", {
      statusCode: 500,
      body: { message: "failure" },
    });
    cy.intercept("GET", "**/api/imdb-ratings/genre-stats*", []);

    cy.visit("/rating-statistics");
    cy.get('[aria-labelledby="select-label"][role="combobox"]').click();
    cy.contains('[role="option"]', "25.09.2025").click();

    cy.contains("Fetch title type counts").should("be.visible");
  });

  it("shows an error if genre stats data fails", () => {
    cy.intercept("GET", "**/api/imdb-ratings/yearly-average*", []);
    cy.intercept("GET", "**/api/imdb-ratings/title-type-count*", []);
    cy.intercept("GET", "**/api/imdb-ratings/genre-stats*", {
      statusCode: 500,
      body: { message: "failure" },
    });

    cy.visit("/rating-statistics");
    cy.get('[aria-labelledby="select-label"][role="combobox"]').click();
    cy.contains('[role="option"]', "25.09.2025").click();

    cy.contains("Fetch genre stats").should("be.visible");
  });

  it("shows an error if all three statistics grids fail", () => {
    cy.intercept("GET", "**/api/imdb-ratings/yearly-average*", {
      statusCode: 500,
      body: { message: "failure" },
    });
    cy.intercept("GET", "**/api/imdb-ratings/title-type-count*", {
      statusCode: 500,
      body: { message: "failure" },
    });
    cy.intercept("GET", "**/api/imdb-ratings/genre-stats*", {
      statusCode: 500,
      body: { message: "failure" },
    });

    cy.visit("/rating-statistics");

    cy.get('[aria-labelledby="select-label"][role="combobox"]').click();
    cy.contains('[role="option"]', "25.09.2025").click();

    cy.contains("Fetch yearly avarage").should("be.visible");
    cy.contains("Fetch title type counts").should("be.visible");
    cy.contains("Fetch genre stats").should("be.visible");
  });
});
