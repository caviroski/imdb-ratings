describe("World Map", () => {
  it("renders country counts on the choropleth map", () => {
    cy.intercept("GET", "**/api/imdb-ratings/country-counts", [
      { country: "United States", count: 30 },
      { country: "United Kingdom", count: 20 },
      { country: "Japan", count: 10 },
    ]).as("countryCounts");

    cy.visit("/world-map");

    cy.wait("@countryCounts").its("response.statusCode").should("eq", 200);
    cy.get('[data-testid="world-map"]').should("be.visible");
    cy.get('[data-testid="world-map"] svg').should("exist");
  });

  it("renders a usable empty map when no country data is returned", () => {
    cy.intercept("GET", "**/api/imdb-ratings/country-counts", []);

    cy.visit("/world-map");

    cy.get('[data-testid="world-map"]').should("be.visible");
    cy.get('[data-testid="world-map"] svg').should("exist");
  });

  it("keeps the map mounted when country data fails to load", () => {
    cy.intercept("GET", "**/api/imdb-ratings/country-counts", {
      statusCode: 500,
      body: { message: "failure" },
    });

    cy.visit("/world-map");
    cy.get('[data-testid="world-map"]').should("be.visible");
    cy.get('[data-testid="world-map"] svg').should("exist");
  });
});
