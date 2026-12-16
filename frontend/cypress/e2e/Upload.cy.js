describe("Upload File", () => {
  afterEach(() => {
    cy.intercept(
      "POST",
      "**/api/imdb-ratings/stop-filling-missing-countries",
      "Stopped filling countries"
    );
  });

  it("should load and show the heading", () => {
    cy.visit("/");
    cy.contains("a", "Upload File");
    cy.contains("a", "Compare Dates");
    cy.contains("a", "Year Watch");
    cy.contains("a", "Statistics");
    cy.contains("a", "All Data");
    cy.contains("a", "World Map");
  });

  it("can click a button", () => {
    cy.intercept("GET", "http://localhost:8080/api/imdb-ratings/file-names").as("getFileNames");

    cy.visit("/");
    cy.get("button").contains("Upload").click();
    
    cy.wait("@getFileNames").its("response.statusCode").should("eq", 200);

    cy.get('[data-testid="file-input"]').selectFile('cypress/fixtures/09.10.2025.csv', { force: true });

    cy.get('input[type="file"]').then(($input) => {
      const files = $input[0].files;
      expect(files[0].name).to.equal('09.10.2025.csv');
    });
  });

  it("shows error on invalid file upload extension", () => {
    cy.visit("/");
    cy.get("button").contains("Upload").click();
    cy.get('[data-testid="file-input"]').selectFile('cypress/fixtures/invalid-file.txt', { force: true });
    cy.contains("Please upload a valid CSV file.");
  });

  it("shows error on invalid file upload date format", () => {
    cy.visit("/");
    cy.get("button").contains("Upload").click();
    cy.get('[data-testid="file-input"]').selectFile('cypress/fixtures/15.15.2025.csv', { force: true });
    cy.contains("Please upload file with valid date format dd.mm.yyyy.");
  });

  it("shows success message on valid file upload", () => {
    cy.intercept("POST", "http://localhost:8080/api/imdb-ratings/upload").as("fileUpload");
    cy.visit("/");
    cy.get("button").contains("Upload").click();
    cy.get('[data-testid="file-input"]').selectFile('cypress/fixtures/09.10.2025.csv', { force: true });
    cy.wait("@fileUpload").its("response.statusCode").should("eq", 200);
    cy.contains("Upload successful!");
  });

  it("shows error message on failed file upload", () => {
    cy.intercept("POST", "http://localhost:8080/api/imdb-ratings/upload", {
      statusCode: 500,
      body: {},
    }).as("fileUploadFail");
    cy.visit("/");
    cy.get("button").contains("Upload").click();
    cy.get('[data-testid="file-input"]').selectFile('cypress/fixtures/09.10.2025.csv', { force: true });
    cy.wait("@fileUploadFail").its("response.statusCode").should("eq", 500);
    cy.contains("Upload failed.");
  });

  it("click on fill missng countries button", () => {
    cy.intercept("POST", "http://localhost:8080/api/imdb-ratings/fill-missing-countries", {
      statusCode: 200,
      body: {},
    }).as("fillMissingCountries");
    cy.visit("/");
    cy.get("button").contains("Fill Missing Countries").click();
    cy.wait("@fillMissingCountries").its("response.statusCode").should("eq", 200);
    cy.contains("Missing countries filled successfully.");
  });

  it("shows error message on failed fill missing countries", () => {
    cy.intercept("POST", "http://localhost:8080/api/imdb-ratings/fill-missing-countries", {
      statusCode: 500,
      body: {},
    }).as("fillMissingCountriesFail");
    cy.visit("/");
    cy.get("button").contains("Fill Missing Countries").click();
    cy.wait("@fillMissingCountriesFail").its("response.statusCode").should("eq", 500);
    cy.contains("Failed to fill missing countries - Request failed with status code 500");
  });

  it("navigates to Compare Dates page", () => {
    cy.visit("/");
    cy.get("a").contains("Compare Dates").click();
    cy.url().should("include", "/compare");
    cy.contains("It will compare the number of votes for the entries.");
  });

  it("ul list should have 12 li elements", () => {
    cy.intercept("GET", "http://localhost:8080/api/imdb-ratings/file-names").as("getFileNames");
    cy.visit("/");
    cy.wait("@getFileNames").its("response.statusCode").should("eq", 200);

    cy.get("ul")
      .should('be.visible')
      .find("li")
      .should('be.visible')
      .should("have.length", 12);
  });

  it("click on delete date should work", () => {
    cy.intercept("DELETE", "http://localhost:8080/api/imdb-ratings/delete-by-file/25.09.2025", {
      statusCode: 200,
      body: "Cleaned file data from 20 entries for file: 25.09.2025",
      headers: { "Content-Type": "text/plain" }
    }).as("deleteDate");

    cy.intercept("GET", "http://localhost:8080/api/imdb-ratings/file-names").as("getFileNames");
    cy.visit("/");
    cy.wait("@getFileNames").its("response.statusCode").should("eq", 200);

    cy.get('[data-testid="delete-button-25.09.2025"]').click();
    cy.get("button").contains("Agree").click();
    cy.wait("@deleteDate").its("response.statusCode").should("eq", 200);
    cy.contains("Cleaned file data from");
  });

  it("shows error message on failed delete date", () => {
    cy.intercept("DELETE", "http://localhost:8080/api/imdb-ratings/delete-by-file/25.09.2025", {
      statusCode: 500,
      body: {},
    }).as("deleteDateFail");

    cy.intercept("GET", "http://localhost:8080/api/imdb-ratings/file-names").as("getFileNames");
    cy.visit("/");
    cy.wait("@getFileNames").its("response.statusCode").should("eq", 200);

    cy.get('[data-testid="delete-button-25.09.2025"]').click();
    cy.get("button").contains("Agree").click();
    cy.wait("@deleteDateFail").its("response.statusCode").should("eq", 500);
    cy.contains("Failed to delete entry.");
  });

  it("click on stop filling countries button", () => {
    cy.intercept("POST", "http://localhost:8080/api/imdb-ratings/stop-filling-missing-countries", {
      statusCode: 200,
      body: "Stopped filling countries",
      headers: { "Content-Type": "text/plain" }
    }).as("stopFillCountries");

    cy.intercept("GET", "http://localhost:8080/api/imdb-ratings/file-names").as("getFileNames");
    cy.visit("/");
    cy.wait("@getFileNames").its("response.statusCode").should("eq", 200);

    cy.get("button").contains("Fill Missing Countries").click();
    cy.get("button").contains("Stop filling countries").click();
    cy.wait("@stopFillCountries").its("response.statusCode").should("eq", 200);
    cy.contains("Stopped filling countries");
  });

  it("shows error message on failed stop filling countries", () => {
    cy.intercept("POST", "http://localhost:8080/api/imdb-ratings/stop-filling-missing-countries", {
      statusCode: 500,
      body: "Request failed with status code 500",
      headers: { "Content-Type": "text/plain" }
    }).as("stopFillCountriesFail");

    cy.intercept("GET", "http://localhost:8080/api/imdb-ratings/file-names").as("getFileNames");
    cy.visit("/");
    cy.wait("@getFileNames").its("response.statusCode").should("eq", 200);

    cy.get("button").contains("Fill Missing Countries").click();
    cy.get("button").contains("Stop filling countries").click();
    cy.wait("@stopFillCountriesFail").its("response.statusCode").should("eq", 500);
    cy.contains("Request failed with status code 500");
  });

  it("dates of upload files are shown in descending order", () => {
    cy.intercept("GET", "http://localhost:8080/api/imdb-ratings/file-names").as("getFileNames");
    cy.visit("/");
    cy.wait("@getFileNames").its("response.statusCode").should("eq", 200);

    cy.intercept("GET", "http://localhost:8080/api/imdb-ratings/file-names").as("getFileNames");
    cy.wait("@getFileNames");
    const expectedDates = ["14.05.2025", "28.07.2025", "06.08.2025", "14.08.2025", "25.08.2025", "09.09.2025", "25.09.2025", "17.12.2025", "15.01.2026", "05.02.2026", "26.03.2026", "18.10.2026"];
    cy.get("ul").find("li").should("have.length", expectedDates.length).each((item, index) => {
      cy.wrap(item).should("contain.text", expectedDates[index]);
    });
  });

  it("every li element has a delete button", () => {
    cy.intercept("GET", "http://localhost:8080/api/imdb-ratings/file-names").as("getFileNames");
    cy.visit("/");
    cy.wait("@getFileNames").its("response.statusCode").should("eq", 200);

    cy.get("ul").find("li").each((item) => {
      cy.wrap(item).find('[data-testid^="delete-button-"]').should('exist');
    });
  });

  it("cancels file deletion without calling the delete API", () => {
    cy.intercept("GET", "**/api/imdb-ratings/file-names", ["25.09.2025"]);
    cy.intercept("DELETE", "**/api/imdb-ratings/delete-by-file/**").as("deleteDate");

    cy.visit("/");
    cy.get('[data-testid="delete-button-25.09.2025"]').click();
    cy.get('[role="dialog"]').should("be.visible");
    cy.get("button").contains("Cancel").click();

    cy.get('[role="dialog"]').should("not.exist");
    cy.get('@deleteDate.all').should("have.length", 0);
  });

  it("shows error message on failed delete date", () => {
    cy.intercept("DELETE", "http://localhost:8080/api/imdb-ratings/delete-by-file/25.09.2025", {
      statusCode: 500,
      body: {},
    }).as("deleteDateFail");

    cy.intercept("GET", "http://localhost:8080/api/imdb-ratings/file-names").as("getFileNames");
    cy.visit("/");
    cy.wait("@getFileNames").its("response.statusCode").should("eq", 200);

    cy.get('[data-testid="delete-button-25.09.2025"]').click();
    cy.get("button").contains("Agree").click();
    cy.wait("@deleteDateFail").its("response.statusCode").should("eq", 500);
    cy.contains("Failed to delete entry.");
  });
});
