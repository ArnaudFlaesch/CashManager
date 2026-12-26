import { HttpErrorResponse } from "@angular/common/http";
import { of, throwError } from "rxjs";
import { vi } from "vitest";

import { settleRequest } from "./settle-request";

describe("settleRequest", () => {
  it("Should apply the response and resolve to true when the request succeeds", async () => {
    const onSuccess = vi.fn();
    const onError = vi.fn();
    expect(await settleRequest(of(42), onSuccess, onError)).toBe(true);
    expect(onSuccess).toHaveBeenCalledWith(42);
    expect(onError).not.toHaveBeenCalled();
  });

  it("Should handle the error and resolve to false when the request fails", async () => {
    const error = new HttpErrorResponse({ status: 500 });
    const onSuccess = vi.fn();
    const onError = vi.fn();
    expect(
      await settleRequest(
        throwError(() => error),
        onSuccess,
        onError
      )
    ).toBe(false);
    expect(onSuccess).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledWith(error);
  });
});
