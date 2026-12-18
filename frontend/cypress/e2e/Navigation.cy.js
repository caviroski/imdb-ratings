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

  it("navigates to all application pages with a mobile viewport", () => {
    cy.viewport(375, 812);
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

  it("navigates to all application pages with a tablet viewport", () => {
    cy.viewport(768, 1024);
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

  it("navigates to all application pages with a desktop viewport", () => {
    cy.viewport(1440, 900);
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

  it("supports browser back and forward navigation", () => {
    cy.visit("/");

    cy.contains("a", "Compare Dates").click();
    cy.location("pathname").should("eq", "/compare");

    cy.contains("a", "Year Watch").click();
    cy.location("pathname").should("eq", "/year");

    cy.go("back");
    cy.location("pathname").should("eq", "/compare");

    cy.go("back");
    cy.location("pathname").should("eq", "/upload");

    cy.go("forward");
    cy.location("pathname").should("eq", "/compare");
  });
});
