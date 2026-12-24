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

  it("opens the IMDb results for a clicked year", () => {
    cy.visit("/year");
    cy.wait("@yearCount");
    cy.window().then((window) => {
      cy.stub(window, "open").as("openWindow");
    });

    cy.get(".MuiBarChart-element").first().click({ force: true });

    cy.get("@openWindow").should(
      "have.been.calledOnceWith",
      "https://www.imdb.com/search/title/?release_date=2020-01-01,2020-12-31&my_ratings=restrict&count=250",
      "_blank"
    );
  });

  it("shows a message when the selected date is cleared", () => {
    cy.intercept("GET", "**/api/imdb-ratings/file-names", ["", ...dates]);

    cy.visit("/year");
    cy.get('[role="combobox"]').click();
    cy.contains('[role="option"]', dates[0]).click();
    cy.get('[role="combobox"]').click();
    cy.get('[role="option"]').first().click();

    cy.contains("Please select a date").should("be.visible");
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

  it("handles a failed year count request", () => {
    cy.intercept("GET", "**/api/imdb-ratings/year-count*", {
      statusCode: 500,
      body: {},
    }).as("failedYearCount");

    cy.visit("/year");
    cy.wait("@failedYearCount").its("response.statusCode").should("eq", 500);
    cy.contains("Failed to load year statistics.").should("be.visible");
  });

  it("handles a failed file names request", () => {
    cy.intercept("GET", "**/api/imdb-ratings/file-names", {
      statusCode: 500,
      body: {},
    }).as("failedFileNames");

    cy.visit("/year");
    cy.wait("@failedFileNames").its("response.statusCode").should("eq", 500);
    cy.contains("Failed to load available dates.").should("be.visible");
  });

  it("handles an empty file names dataset", () => {
    cy.intercept("GET", "**/api/imdb-ratings/file-names", []).as("emptyFileNames");

    cy.visit("/year");
    cy.wait("@emptyFileNames");
    cy.contains("No available dates found.").should("be.visible");
  });

  it("handles a failed year count request after selecting a date", () => {
    cy.intercept("GET", "**/api/imdb-ratings/year-count*", {
      statusCode: 500,
      body: {},
    }).as("failedYearCountAfterSelect");

    cy.visit("/year");
    cy.get('[role="combobox"]').click();
    cy.contains('[role="option"]', "25.09.2025").click();
    
    cy.wait("@failedYearCountAfterSelect").its("response.statusCode").should("eq", 500);
    cy.contains("Failed to load year statistics.").should("be.visible");
  });

  it("handles an empty year dataset after selecting a date", () => {
    cy.intercept("GET", "**/api/imdb-ratings/year-count*", {
      totalItems: 0,
      years: [],
    }).as("emptyYearCountAfterSelect");

    cy.visit("/year");
    cy.get('[role="combobox"]').click();
    cy.contains('[role="option"]', "25.09.2025").click();

    cy.wait("@emptyYearCountAfterSelect");
    cy.contains("Total watched: 0 items").should("be.visible");
  });

  it("does not offer dates when the file names request fails", () => {
    cy.intercept("GET", "**/api/imdb-ratings/file-names", {
      statusCode: 500,
      body: {},
    }).as("failedFileNamesAfterSelect");

    cy.visit("/year");

    cy.wait("@failedFileNamesAfterSelect").its("response.statusCode").should("eq", 500);
    cy.contains("Failed to load available dates.").should("be.visible");
    cy.get('[role="combobox"]').click();
    cy.get('[role="option"]').should("not.exist");
  });
});
