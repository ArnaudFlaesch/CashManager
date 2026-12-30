/// <reference types="cypress" />

declare namespace Cypress {
  interface Chainable {
    loginAsAdmin(): Chainable<Response>;

    loginAsUser(): Chainable<Response>;

    shouldDisplayErrorMessage(errorMessage: string): Chainable;
  }
}

declare module "mochawesome/addContext" {
  export default function addContext(testContext: { test: unknown }, context: unknown): void;
}
