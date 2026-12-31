import { getAccentColor, getChartOptions, getNeutralColor, getSeriesColor } from "./chart-options";

describe("getChartOptions", () => {
  it("Should return chart options with colors matching the theme", () => {
    const lightOptions = getChartOptions(false);
    expect(lightOptions?.color).toBe("#7a7770");
    expect(lightOptions?.scales?.["y"]?.grid?.color).toBe("rgb(203 198 190 / 50%)");

    const darkOptions = getChartOptions(true);
    expect(darkOptions?.color).toBe("#959089");
    expect(darkOptions?.scales?.["y"]?.grid?.color).toBe("rgb(73 70 64 / 60%)");
  });

  it("Should give each series the color of its position, and a neutral color after the last one", () => {
    expect(getSeriesColor(0, false)).toBe("#b8860b");
    expect(getSeriesColor(0, true)).toBe("#c2941c");
    expect(getSeriesColor(5, false)).toBe("#d0703f");
    expect(getSeriesColor(6, false)).toBe(getNeutralColor(false));
    expect(getSeriesColor(-1, true)).toBe(getNeutralColor(true));
  });

  it("Should return the accent color of the theme", () => {
    expect(getAccentColor(false)).toBe("#9f6d00");
    expect(getAccentColor(true)).toBe("#fabc53");
  });
});
