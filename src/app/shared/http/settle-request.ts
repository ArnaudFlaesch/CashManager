import { HttpErrorResponse } from "@angular/common/http";
import { Observable } from "rxjs";

/**
 * Sends a request, applies its response or handles its error as soon as it is received, then
 * resolves to true when the request succeeded, false when it failed.
 */
export function settleRequest<T>(
  request: Observable<T>,
  onSuccess: (response: T) => void,
  onError: (error: HttpErrorResponse) => void
): Promise<boolean> {
  return new Promise((resolve) => {
    request.subscribe({
      next: (response) => {
        onSuccess(response);
        resolve(true);
      },
      error: (error: HttpErrorResponse) => {
        onError(error);
        resolve(false);
      }
    });
  });
}
