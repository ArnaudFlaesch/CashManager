import { Route } from "@angular/router";

import { ErrorPage } from "@features/error/error-page";
import { homeRoutes } from "@features/home/home.routes";
import { Login } from "@features/login/login";

import { routes } from "./app.routes";

describe("Routes", () => {
  function findRoute(path: string): Route | undefined {
    return routes.find((route) => route.path === path);
  }

  it("Should lazy load each page", async () => {
    expect(await findRoute("login")?.loadComponent?.()).toEqual(Login);
    expect(await findRoute("home")?.loadChildren?.()).toEqual(homeRoutes);
    expect(await findRoute("error")?.loadComponent?.()).toEqual(ErrorPage);
  });

  it("Should protect the home page and redirect the unknown pages to it", () => {
    expect(findRoute("home")?.canActivate).toHaveLength(1);
    expect(findRoute("**")?.redirectTo).toBe("home");
  });
});
