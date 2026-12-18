const dates = [
  "14.05.2025",
  "28.07.2025",
  "06.08.2025",
  "14.08.2025",
  "25.08.2025",
  "09.09.2025",
  "25.09.2025",
  "17.12.2025",
  "15.01.2026",
  "05.02.2026",
  "26.03.2026",
  "18.10.2026",
];

const comparisonRows = [
  {
    id: 1,
    dateRated: "2025-05-07",
    name: "Pevaj (2025)",
    link: "https://www.imdb.com/title/tt0000001",
    firstDate: 376,
    secondDate: 382,
    difference: 6,
  },
  {
    id: 2,
    dateRated: "2025-05-03",
    name: "Another Movie (2024)",
    link: "https://www.imdb.com/title/tt0000002",
    firstDate: 1208,
    secondDate: 1221,
    difference: 13,
  },
  {
    id: 3,
    dateRated: "2025-04-29",
    name: "A Third Movie (2023)",
    link: "https://www.imdb.com/title/tt0000003",
    firstDate: 46,
    secondDate: 49,
    difference: 3,
  },
];

describe("Compare Dates", () => {
  beforeEach(() => {
    cy.intercept("GET", "**/api/imdb-ratings/file-names", dates).as("getFileNames");
    cy.intercept("GET", "**/api/imdb-ratings/compare*", (request) => {
      const search = (request.query.search || "").toLowerCase();
      const rows = comparisonRows.filter((row) =>
        row.name.toLowerCase().includes(search)
      );

      request.reply({ statusCode: 200, body: rows });
    }).as("getComparisonData");
  });

  it("should load and show the heading", () => {
    cy.visit("/compare");
    cy.wait("@getFileNames").its("response.statusCode").should("eq", 200);

    cy.contains("p", "It will compare the number of votes for the entries.");
  });

  it("should show two date dropdowns", () => {
    cy.visit("/compare");
    cy.wait("@getFileNames").its("response.statusCode").should("eq", 200);

    cy.get('[data-testid="select-from-date-div"]').should("exist");
    cy.get('[data-testid="select-to-date-div"]').should("exist");
  });

  it("should load all available dates", () => {
    cy.visit("/compare");
    cy.wait("@getFileNames").its("response.statusCode").should("eq", 200);

    cy.get('[data-testid="select-from-date-div"]').find("div").click();
    cy.get("li").should("have.length", dates.length);
  });

  it("should load all dates from second dropdown", () => {
    cy.visit("/compare");
    cy.wait("@getFileNames").its("response.statusCode").should("eq", 200);

    cy.get('[data-testid="select-to-date-div"]').find("div").click();
    cy.get("li").should("have.length", dates.length);
  });

  it("should select from first dropdown and second should have one less date available", () => {
    cy.visit("/compare");
    cy.wait("@getFileNames").its("response.statusCode").should("eq", 200);

    cy.get('[data-testid="select-from-date-div"]').find("div").click();
    cy.get("li").first().click();

    cy.get('[data-testid="select-to-date-div"]').find("div").click();
    cy.get("li").should("have.length", dates.length - 1);
  });

  it("should select from second dropdown and there is data in the table", () => {
    cy.visit("/compare");
    cy.wait("@getFileNames").its("response.statusCode").should("eq", 200);

    cy.get('[data-testid="select-from-date-div"]').find("div").click();
    cy.get("li").first().click();

    cy.get('[data-testid="select-to-date-div"]').find("div").click();
    cy.get("li").first().click();

    cy.wait("@getComparisonData").its("response.statusCode").should("eq", 200);

    cy.get('[data-id="1"]').should("exist");
    cy.get('[data-id="1"]').contains("2025-05-07");
    cy.get('[data-id="1"]').contains("376");
    cy.get('[data-id="1"]').contains("382");

    cy.get('[data-id="2"]').should("exist");
    cy.get('[data-id="2"]').contains("2025-05-03");
    cy.get('[data-id="2"]').contains("1208");
    cy.get('[data-id="2"]').contains("1221");

    cy.get('[data-id="3"]').should("exist");
    cy.get('[data-id="3"]').contains("2025-04-29");
    cy.get('[data-id="3"]').contains("46");
    cy.get('[data-id="3"]').contains("49");
  });

  it("should search", () => {
    cy.visit("/compare");
    cy.wait("@getFileNames").its("response.statusCode").should("eq", 200);

    cy.get('[data-testid="select-from-date-div"]').find("div").click();
    cy.get("li").first().click();

    cy.get('[data-testid="select-to-date-div"]').find("div").click();
    cy.get("li").first().click();

    cy.wait("@getComparisonData").its("response.statusCode").should("eq", 200);

    cy.get('[data-testid="search-input"]').type("pevaj{enter}");
    cy.wait("@getComparisonData").its("response.statusCode").should("eq", 200);

    cy.get('[data-id="1"]').should("exist");
    cy.get('[data-id="1"]').contains("2025-05-07");
    cy.get('[data-id="1"]').contains("376");
    cy.get('[data-id="1"]').contains("382");

    cy.get('[data-id="2"]').should("not.exist");
    cy.get('[data-id="3"]').should("not.exist");
  });

  it("should load rows in the table", () => {
    cy.visit("/compare");
    cy.wait("@getFileNames").its("response.statusCode").should("eq", 200);

    cy.get('[data-testid="select-from-date-div"]').find("div").click();
    cy.get("li").first().click();

    cy.get('[data-testid="select-to-date-div"]').find("div").click();
    cy.get("li").first().click();

    cy.wait("@getComparisonData").its("response.statusCode").should("eq", 200);

    cy.get('[data-testid="data-grid"]').contains("Pevaj (2025)").should("be.visible");
  });
});
