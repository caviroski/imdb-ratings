describe("Year Watch", () => {
  const dates = ["14.05.2025", "25.09.2025"];

  beforeEach(() => {
    cy.intercept("GET", "**/api/imdb-ratings/file-names", dates);
    cy.intercept("GET", "**/api/imdb-ratings/year-count*", {
      totalItems: 42,
      years: [
        { year: 2020, itemsNum: 12 },
        { year: 2021, itemsNum: 30 },
      ],
    }).as("yearCount");
  });

  it("loads dates and year statistics for the selected date", () => {
    cy.visit("/year");

    cy.contains("Total watched: 42 items").should("be.visible");
    cy.wait("@yearCount");

    cy.get('[role="combobox"]').click();
    cy.contains('[role="option"]', "25.09.2025").click();

    cy.wait("@yearCount").its("response.statusCode").should("eq", 200);
    cy.contains("How many enteries are watched").should("be.visible");
  });

  it("handles an empty year dataset", () => {
    cy.intercept("GET", "**/api/imdb-ratings/year-count*", {
      totalItems: 0,
      years: [],
    }).as("emptyYearCount");

    cy.visit("/year");
    cy.wait("@emptyYearCount");
    cy.contains("Total watched: 0 items").should("be.visible");
  });
});
