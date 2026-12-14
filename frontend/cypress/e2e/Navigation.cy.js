describe("Application navigation", () => {
  beforeEach(() => {
    cy.intercept("GET", "**/api/imdb-ratings/file-names", []);
  });

  it("redirects the root route to Upload and shows every page link", () => {
    cy.visit("/");

    cy.url().should("include", "/upload");
    cy.contains("a", "Upload File").should("be.visible");
    cy.contains("a", "Compare Dates").should("be.visible");
    cy.contains("a", "Year Watch").should("be.visible");
    cy.contains("a", "Statistics").should("be.visible");
    cy.contains("a", "All Data").should("be.visible");
    cy.contains("a", "World Map").should("be.visible");
  });

  it("navigates to all application pages", () => {
    cy.visit("/");

    const routes = [
      ["Compare Dates", "/compare"],
      ["Year Watch", "/year"],
      ["Statistics", "/rating-statistics"],
      ["All Data", "/all-data"],
      ["World Map", "/world-map"],
      ["Upload File", "/upload"],
    ];

    routes.forEach(([label, route]) => {
      cy.contains("a", label).click();
      cy.url().should("include", route);
    });
  });
});
