describe("Responsive routes", () => {
  beforeEach(() => {
    cy.intercept("GET", "**/api/imdb-ratings/file-names", []);
  });

  it("supports navigation on a mobile viewport", () => {
    cy.viewport(375, 812);
    cy.visit("/");

    cy.contains("a", "Compare Dates").click();
    cy.location("pathname").should("eq", "/compare");
    cy.get("nav").should("be.visible");
  });

  it("loads navigation without a redirect loop on an unknown route", () => {
    cy.visit("/not-a-real-page");

    cy.location("pathname").should("eq", "/not-a-real-page");
    cy.get("nav").should("be.visible");
    cy.contains("a", "Upload File").should("be.visible");
  });
});
