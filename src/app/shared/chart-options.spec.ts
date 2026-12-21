import { getAccentColor, getChartOptions, getNeutralColor, getSeriesColor } from "./chart-options";

describe("getChartOptions", () => {
  it("Should return chart options with colors matching the theme", () => {
    const lightOptions = getChartOptions(false);
    expect(lightOptions?.color).toBe("#727973");
    expect(lightOptions?.scales?.["y"]?.grid?.color).toBe("rgb(193 200 193 / 50%)");

    const darkOptions = getChartOptions(true);
    expect(darkOptions?.color).toBe("#8b928c");
    expect(darkOptions?.scales?.["y"]?.grid?.color).toBe("rgb(65 72 67 / 60%)");
  });

  it("Should give each series the color of its position, and a neutral color after the last one", () => {
    expect(getSeriesColor(0, false)).toBe("#3d8b5f");
    expect(getSeriesColor(0, true)).toBe("#4b9a6d");
    expect(getSeriesColor(5, false)).toBe("#d46f93");
    expect(getSeriesColor(6, false)).toBe(getNeutralColor(false));
    expect(getSeriesColor(-1, true)).toBe(getNeutralColor(true));
  });

  it("Should return the accent color of the theme", () => {
    expect(getAccentColor(false)).toBe("#436652");
    expect(getAccentColor(true)).toBe("#a9cfb7");
  });
});
