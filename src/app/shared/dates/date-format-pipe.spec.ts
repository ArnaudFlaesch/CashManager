import { DateFormatPipe } from "./date-format-pipe";

describe("DateFormatPipe", () => {
  const pipe = new DateFormatPipe();
  const date = new Date(2022, 2, 15, 10, 30);

  it("Should format a date, or its string, in the short french format", () => {
    expect(pipe.transform(date, "short")).toBe("15/03/2022");
    expect(pipe.transform(date.toString(), "short")).toBe("15/03/2022");
  });

  it("Should format a date, or its string, in the full french format by default", () => {
    expect(pipe.transform(date)).toBe("15/03/2022 10:30:00");
    expect(pipe.transform(date.toString())).toBe("15/03/2022 10:30:00");
  });

  it("Should parse a date without time as a local date", () => {
    expect(pipe.transform("2026-10-20", "short")).toBe("20/10/2026");
    expect(pipe.transform("2026-10-20")).toBe("20/10/2026 00:00:00");
  });
});
