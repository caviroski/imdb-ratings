describe("All Data", () => {
  beforeEach(() => {
    cy.intercept("GET", "**/api/imdb-ratings/file-names", ["14.05.2025", "25.09.2025"]);
    cy.intercept("GET", "**/api/imdb-ratings/ratings-by-date*", [
      {
        id: 1,
        const: "tt0000001",
        yourRating: 9,
        dateRated: "2025-09-25",
        title: "Cypress Test Movie",
        originalTitle: "Cypress Test Movie",
        url: "https://www.imdb.com/title/tt0000001/",
        titleType: "movie",
        imdbRating: 8.5,
        runtime: 120,
        year: 2020,
        genres: "Drama",
        numVotes: 1000,
        releaseDate: "2020-01-01",
        directors: "Test Director",
      },
    ]).as("ratingsByDate");
  });

  it("loads the selected export into the data grid", () => {
    cy.visit("/all-data");

    cy.get('[aria-labelledby="select-label"][role="combobox"]').click();
    cy.contains('[role="option"]', "25.09.2025").click();

    cy.wait("@ratingsByDate").its("response.statusCode").should("eq", 200);
    cy.contains("All the data from the export").should("be.visible");
    cy.contains("Cypress Test Movie").should("be.visible");
  });

  it("shows an error when ratings for the selected date cannot be loaded", () => {
    cy.intercept("GET", "**/api/imdb-ratings/ratings-by-date*", {
      statusCode: 500,
      body: { message: "failure" },
    });

    cy.visit("/all-data");
    cy.get('[aria-labelledby="select-label"][role="combobox"]').click();
    cy.contains('[role="option"]', "25.09.2025").click();

    cy.contains("Failed to fetch ratings").should("be.visible");
  });
});
