import { TestBed } from "@angular/core/testing";

import { App } from "./app";

describe("App", () => {
  it("Should render the router outlet", async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector("router-outlet")).not.toBeNull();
  });
});
