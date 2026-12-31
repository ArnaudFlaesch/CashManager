const MILLISECONDS_IN_A_MINUTE = 60 * 1000;

/**
 * Same wall-clock time, read as UTC.
 * Ex: Fri Sep 09 2022 00:00:00 GMT+0200 gives Fri Sep 09 2022 02:00:00 GMT+0200
 */
export function toUtcWallClock(date: Date): Date {
  return new Date(date.getTime() - date.getTimezoneOffset() * MILLISECONDS_IN_A_MINUTE);
}
