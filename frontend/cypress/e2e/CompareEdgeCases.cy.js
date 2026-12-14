describe("Compare edge cases", () => {
  it("shows an error when comparison data cannot be loaded", () => {
    cy.intercept("GET", "**/api/imdb-ratings/file-names", [
      "14.05.2025",
      "25.09.2025",
    ]);
    cy.intercept("GET", "**/api/imdb-ratings/compare*", {
      statusCode: 500,
      body: { message: "comparison failed" },
    }).as("failedComparison");

    cy.visit("/compare");
    cy.get('[aria-labelledby="select-label"][role="combobox"]').eq(0).click();
    cy.contains('[role="option"]', "14.05.2025").click();
    cy.get('[aria-labelledby="select-label"][role="combobox"]').eq(1).click();
    cy.contains('[role="option"]', "25.09.2025").click();

    cy.wait("@failedComparison");
    cy.contains("Get comparison data -").should("be.visible");
  });
});
