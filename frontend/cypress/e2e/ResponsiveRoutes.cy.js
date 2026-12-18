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

  it("loads navigation without a redirect loop on an unknown route with a mobile viewport", () => {
    cy.viewport(375, 812);
    cy.visit("/not-a-real-page");

    cy.location("pathname").should("eq", "/not-a-real-page");
    cy.get("nav").should("be.visible");
    cy.contains("a", "Upload File").should("be.visible");
  });

  it("loads navigation without a redirect loop on an unknown route with a tablet viewport", () => {
    cy.viewport(768, 1024);
    cy.visit("/not-a-real-page");

    cy.location("pathname").should("eq", "/not-a-real-page");
    cy.get("nav").should("be.visible");
    cy.contains("a", "Upload File").should("be.visible");
  });

  it("loads navigation without a redirect loop on an unknown route with a desktop viewport", () => {
    cy.viewport(1440, 900);
    cy.visit("/not-a-real-page");

    cy.location("pathname").should("eq", "/not-a-real-page");
    cy.get("nav").should("be.visible");
    cy.contains("a", "Upload File").should("be.visible");
  });

  it("loads navigation without a redirect loop on an unknown route with a large desktop viewport", () => {
    cy.viewport(1920, 1080);
    cy.visit("/not-a-real-page");

    cy.location("pathname").should("eq", "/not-a-real-page");
    cy.get("nav").should("be.visible");
    cy.contains("a", "Upload File").should("be.visible");
  });

  it("loads navigation without a redirect loop on an unknown route with a small desktop viewport", () => {
    cy.viewport(1024, 768);
    cy.visit("/not-a-real-page");

    cy.location("pathname").should("eq", "/not-a-real-page");
    cy.get("nav").should("be.visible");
    cy.contains("a", "Upload File").should("be.visible");
  });

  it("loads navigation without a redirect loop on an unknown route with a small laptop viewport", () => {
    cy.viewport(1366, 768);
    cy.visit("/not-a-real-page");

    cy.location("pathname").should("eq", "/not-a-real-page");
    cy.get("nav").should("be.visible");
    cy.contains("a", "Upload File").should("be.visible");
  });

  it("loads navigation without a redirect loop on an unknown route with a large laptop viewport", () => {
    cy.viewport(1600, 900);
    cy.visit("/not-a-real-page");

    cy.location("pathname").should("eq", "/not-a-real-page");
    cy.get("nav").should("be.visible");
    cy.contains("a", "Upload File").should("be.visible");
  });

  it("loads navigation without a redirect loop on an unknown route with a small tablet viewport", () => {
    cy.viewport(600, 800);
    cy.visit("/not-a-real-page");

    cy.location("pathname").should("eq", "/not-a-real-page");
    cy.get("nav").should("be.visible");
    cy.contains("a", "Upload File").should("be.visible");
  });

  it("loads navigation without a redirect loop on an unknown route with a large tablet viewport", () => {
    cy.viewport(800, 1280);
    cy.visit("/not-a-real-page");

    cy.location("pathname").should("eq", "/not-a-real-page");
    cy.get("nav").should("be.visible");
    cy.contains("a", "Upload File").should("be.visible");
  });

  it("loads navigation without a redirect loop on an unknown route with a small mobile viewport", () => {
    cy.viewport(320, 568);
    cy.visit("/not-a-real-page");

    cy.location("pathname").should("eq", "/not-a-real-page");
    cy.get("nav").should("be.visible");
    cy.contains("a", "Upload File").should("be.visible");
  });
});
