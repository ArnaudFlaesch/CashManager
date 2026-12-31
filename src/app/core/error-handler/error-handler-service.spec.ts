import { HttpErrorResponse } from "@angular/common/http";
import { TestBed } from "@angular/core/testing";
import { MatSnackBar } from "@angular/material/snack-bar";
import { Router } from "@angular/router";
import { firstValueFrom, of, throwError } from "rxjs";
import type { MockInstance } from "vitest";

import { AuthService } from "@core/auth/auth-service";

import { ErrorHandlerService } from "./error-handler-service";

describe("ErrorHandlerService", () => {
  let service: ErrorHandlerService;
  let navigateSpy: MockInstance<Router["navigate"]>;
  let snackbarSpy: MockInstance<MatSnackBar["open"]>;
  let logSpy: MockInstance<Console["error"]>;

  const errorMessage = "Erreur lors de la requête.";
  const loginErrorMessage = "Erreur lors de la connexion de l'utilisateur.";
  const snackbarConfig = { duration: 3000 };

  function httpError(status: number): HttpErrorResponse {
    return new HttpErrorResponse({ status, url: "http://localhost:8080/api" });
  }

  beforeEach(() => {
    service = TestBed.inject(ErrorHandlerService);
    navigateSpy = vi.spyOn(TestBed.inject(Router), "navigate").mockResolvedValue(true);
    snackbarSpy = vi.spyOn(TestBed.inject(MatSnackBar), "open");
    logSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("Should log out then redirect to the login page when the token is no longer valid", async () => {
    const logoutSpy = vi.spyOn(TestBed.inject(AuthService), "logout");
    service.handleError(httpError(401), errorMessage);
    expect(logoutSpy).toHaveBeenCalledWith();
    expect(navigateSpy).toHaveBeenCalledWith(["login"]);
    await vi.waitFor(() => {
      expect(snackbarSpy).toHaveBeenCalledWith(
        "Votre jeton d'authentification n'est plus valide, veuillez vous reconnecter.",
        undefined,
        snackbarConfig
      );
    });
  });

  it("Should log the error when the redirection to the login page fails", async () => {
    navigateSpy.mockRejectedValue(new Error("Navigation error"));
    service.handleError(httpError(401), errorMessage);
    await vi.waitFor(() => {
      expect(logSpy).toHaveBeenCalledWith(new Error("Navigation error"));
    });
    expect(snackbarSpy).not.toHaveBeenCalled();
  });

  it("Should display a specific message when the user is not allowed", () => {
    service.handleError(httpError(403), errorMessage);
    expect(navigateSpy).not.toHaveBeenCalled();
    expect(snackbarSpy).toHaveBeenCalledWith(
      "Vous n'avez pas les droits nécessaires pour effectuer cette opération.",
      undefined,
      snackbarConfig
    );
  });

  it("Should log the error and display the given message for the other errors", () => {
    const error = httpError(500);
    service.handleError(error, errorMessage);
    expect(navigateSpy).not.toHaveBeenCalled();
    expect(logSpy).toHaveBeenCalledWith(error.message);
    expect(snackbarSpy).toHaveBeenCalledWith(errorMessage, undefined, snackbarConfig);
  });

  it("Should handle the error of a request and fall back to a default value", async () => {
    const result = await firstValueFrom(
      throwError(() => httpError(500)).pipe(service.catchError(errorMessage, []))
    );
    expect(result).toEqual([]);
    expect(snackbarSpy).toHaveBeenCalledWith(errorMessage, undefined, snackbarConfig);
  });

  it("Should let the values of a successful request through", async () => {
    const result = await firstValueFrom(of(["value"]).pipe(service.catchError(errorMessage, [])));
    expect(result).toEqual(["value"]);
    expect(snackbarSpy).not.toHaveBeenCalled();
  });

  it("Should display the login error without redirecting", () => {
    service.handleLoginError(httpError(401), loginErrorMessage);
    expect(navigateSpy).not.toHaveBeenCalled();
    expect(snackbarSpy).toHaveBeenCalledWith(loginErrorMessage, undefined, snackbarConfig);
  });

  it("Should log the message of a login error", () => {
    service.handleLoginError(new Error("No access token received"), loginErrorMessage);
    expect(logSpy).toHaveBeenCalledWith("No access token received");
    expect(snackbarSpy).toHaveBeenCalledWith(loginErrorMessage, undefined, snackbarConfig);
  });
});
