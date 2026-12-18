describe("Upload edge cases", () => {
  beforeEach(() => {
    cy.intercept("GET", "**/api/imdb-ratings/file-names", ["25.09.2025"]);
  });

  it("cancels file deletion without calling the delete API", () => {
    cy.intercept("DELETE", "**/api/imdb-ratings/delete-by-file/**").as("deleteDate");

    cy.visit("/upload");
    cy.get('[data-testid="delete-button-25.09.2025"]').click();
    cy.get('[role="dialog"]').should("be.visible");
    cy.get("button").contains("Cancel").click();

    cy.get('[role="dialog"]').should("not.exist");
    cy.get("@deleteDate.all").should("have.length", 0);
  });

  it("rejects a non-CSV file before upload", () => {
    cy.visit("/upload");
    cy.get('[data-testid="file-input"]').selectFile(
      "cypress/fixtures/invalid-file.txt",
      { force: true }
    );

    cy.contains("Please upload a valid CSV file.");
  });

  it("rejects a CSV with an invalid date in its filename", () => {
    cy.visit("/upload");
    cy.get('[data-testid="file-input"]').selectFile(
      "cypress/fixtures/15.15.2025.csv",
      { force: true }
    );

    cy.contains("Please upload file with valid date format dd.mm.yyyy.");
  });

  it("rejects a CSV with a valid date but invalid content", () => {
    cy.intercept("POST", "**/api/imdb-ratings/upload", {
      statusCode: 400,
      body: {},
    }).as("fileUpload");

    cy.visit("/upload");
    cy.get('[data-testid="file-input"]').selectFile(
      "cypress/fixtures/09.10.2025.csv",
      { force: true }
    );

    cy.wait("@fileUpload").its("response.statusCode").should("eq", 400);
    cy.contains("Upload failed.");
  });

  it("rejects a CSV with a valid date but duplicate content", () => {
    cy.intercept("POST", "**/api/imdb-ratings/upload", {
      statusCode: 409,
      body: {},
    }).as("fileUpload");

    cy.visit("/upload");
    cy.get('[data-testid="file-input"]').selectFile(
      "cypress/fixtures/09.10.2025.csv",
      { force: true }
    );

    cy.wait("@fileUpload").its("response.statusCode").should("eq", 409);
    cy.contains("Duplicate file upload.");
  });

  it("rejects a CSV with a valid date but server error", () => {
    cy.intercept("POST", "**/api/imdb-ratings/upload", {
      statusCode: 500,
      body: {},
    }).as("fileUpload");

    cy.visit("/upload");
    cy.get('[data-testid="file-input"]').selectFile(
      "cypress/fixtures/09.10.2025.csv",
      { force: true }
    );

    cy.wait("@fileUpload").its("response.statusCode").should("eq", 500);
    cy.contains("Upload failed.");
  });

  it("rejects a CSV with a valid date but network error", () => {
    cy.intercept("POST", "**/api/imdb-ratings/upload", {
      forceNetworkError: true,
    }).as("fileUpload");

    cy.visit("/upload");
    cy.get('[data-testid="file-input"]').selectFile(
      "cypress/fixtures/09.10.2025.csv",
      { force: true }
    );

    cy.wait("@fileUpload").its("response.statusCode").should("eq", 500);
    cy.contains("Upload failed.");
  });
});
