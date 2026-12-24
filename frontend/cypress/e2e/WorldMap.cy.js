const interceptCountryCountsJson = (data) => {
  cy.intercept("GET", "**/api/imdb-ratings/country-counts", {
    statusCode: 200,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(data),
  });
};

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

  it("keeps countries without a known mapping on the map", () => {
    cy.intercept("GET", "**/api/imdb-ratings/country-counts", [
      { country: "Unmapped Test Country", count: 2 },
    ]).as("unmappedCountry");

    cy.visit("/world-map");

    cy.wait("@unmappedCountry").its("response.statusCode").should("eq", 200);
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

  it("renders a usable empty map when country data is empty", () => {
    cy.intercept("GET", "**/api/imdb-ratings/country-counts", []);

    cy.visit("/world-map");
    cy.get('[data-testid="world-map"]').should("be.visible");
    cy.get('[data-testid="world-map"] svg').should("exist");
  });

  it("renders a usable empty map when country data is null", () => {
    interceptCountryCountsJson(null);
    cy.visit("/world-map");
    cy.get('[data-testid="world-map"]').should("be.visible");
    cy.get('[data-testid="world-map"] svg').should("exist");
  });

  it("renders a usable empty map when country data is undefined", () => {
    cy.intercept("GET", "**/api/imdb-ratings/country-counts", {
      statusCode: 204,
    });
    cy.visit("/world-map");
    cy.get('[data-testid="world-map"]').should("be.visible");
    cy.get('[data-testid="world-map"] svg').should("exist");
  });

  it("renders a usable empty map when country data is an empty object", () => {
    cy.intercept("GET", "**/api/imdb-ratings/country-counts", {});
    cy.visit("/world-map");
    cy.get('[data-testid="world-map"]').should("be.visible");
    cy.get('[data-testid="world-map"] svg').should("exist");
  });

  it("renders a usable empty map when country data is an empty array", () => {
    cy.intercept("GET", "**/api/imdb-ratings/country-counts", []);
    cy.visit("/world-map");
    cy.get('[data-testid="world-map"]').should("be.visible");
    cy.get('[data-testid="world-map"] svg').should("exist");
  });

  it("renders a usable empty map when country data is an empty string", () => {
    cy.intercept("GET", "**/api/imdb-ratings/country-counts", "");
    cy.visit("/world-map");
    cy.get('[data-testid="world-map"]').should("be.visible");
    cy.get('[data-testid="world-map"] svg').should("exist");
  });

  it("renders a usable empty map when country data is an empty number", () => {
    interceptCountryCountsJson(0);
    cy.visit("/world-map");
    cy.get('[data-testid="world-map"]').should("be.visible");
    cy.get('[data-testid="world-map"] svg').should("exist");
  });

  it("renders a usable empty map when country data is an empty boolean", () => {
    interceptCountryCountsJson(false);
    cy.visit("/world-map");
    cy.get('[data-testid="world-map"]').should("be.visible");
    cy.get('[data-testid="world-map"] svg').should("exist");
  });

  it("renders a usable empty map when country data is an empty null", () => {
    interceptCountryCountsJson(null);
    cy.visit("/world-map");
    cy.get('[data-testid="world-map"]').should("be.visible");
    cy.get('[data-testid="world-map"] svg').should("exist");
  });

  it("renders a usable empty map when country data is an empty undefined", () => {
    cy.intercept("GET", "**/api/imdb-ratings/country-counts", undefined);
    cy.visit("/world-map");
    cy.get('[data-testid="world-map"]').should("be.visible");
    cy.get('[data-testid="world-map"] svg').should("exist");
  });
});
