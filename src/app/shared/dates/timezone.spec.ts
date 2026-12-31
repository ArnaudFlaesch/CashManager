import { toUtcWallClock } from "./timezone";

describe("Date utils", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("Should shift the date by the timezone offset, so that its UTC day stays the same", () => {
    const date = new Date(2022, 8, 9);
    const utcDate = toUtcWallClock(date);

    // Written without negation, as the offset is 0 in UTC and -0 is not equal to 0
    expect(date.getTime() - utcDate.getTime()).toEqual(date.getTimezoneOffset() * 60 * 1000);
    expect(utcDate.toISOString().slice(0, 10)).toBe("2022-09-09");
    // The given date is not modified
    expect(date).toEqual(new Date(2022, 8, 9));
  });

  it("Should also shift the date by an offset of half an hour", () => {
    // UTC+5:30, as in India
    vi.spyOn(Date.prototype, "getTimezoneOffset").mockReturnValue(-330);
    const date = new Date(2022, 8, 9);
    expect(date.getTime() - toUtcWallClock(date).getTime()).toBe(-330 * 60 * 1000);
  });
});
