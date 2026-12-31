/**
 * Resolves after the pending macrotasks, so that the resources receive the responses flushed by
 * the HttpTestingController before the test goes on.
 */
export function nextMacrotask(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve));
}
