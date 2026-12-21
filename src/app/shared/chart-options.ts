import { ChartConfiguration } from "chart.js";

/**
 * Colors of the series that each stand for an entity (e.g. a label), in a fixed order with the sage
 * green of CashManager first, its other hues toned down to match it. Checked for the color vision
 * deficiencies on the light and dark surfaces. The series after the last color share a neutral
 * one: the colors are never cycled.
 */
const SERIES_COLORS = {
  light: ["#3d8b5f", "#4a7fd0", "#d0703f", "#8a5cc7", "#c99a1e", "#d46f93"],
  dark: ["#4b9a6d", "#5a8ee0", "#d77a48", "#9a70dc", "#b98d18", "#d77699"]
};
// Tones of the palettes of the theme (see _theme-colors.scss): neutral variant 60 and 50, primary
// 40 and 80, neutral variant 80 and 30 for the grid
const OTHER_SERIES_COLOR = { light: "#8b928c", dark: "#727973" };
/** Accent color of the theme, for the main series of a chart. */
const ACCENT_COLOR = { light: "#436652", dark: "#a9cfb7" };
const TEXT_COLOR = { light: "#727973", dark: "#8b928c" };
const GRID_COLOR = { light: "rgb(193 200 193 / 50%)", dark: "rgb(65 72 67 / 60%)" };

/** Color of the series of the entity at this position, the same in every chart. */
export function getSeriesColor(index: number, isDarkMode: boolean): string {
  const mode = isDarkMode ? "dark" : "light";
  return SERIES_COLORS[mode][index] ?? OTHER_SERIES_COLOR[mode];
}

export function getAccentColor(isDarkMode: boolean): string {
  return isDarkMode ? ACCENT_COLOR.dark : ACCENT_COLOR.light;
}

/** Color of a secondary series, such as a reference line. */
export function getNeutralColor(isDarkMode: boolean): string {
  return isDarkMode ? OTHER_SERIES_COLOR.dark : OTHER_SERIES_COLOR.light;
}

/** Options of the charts, with text and grid colors readable in the light or dark theme. */
export function getChartOptions(isDarkMode: boolean): ChartConfiguration["options"] {
  const textColor = isDarkMode ? TEXT_COLOR.dark : TEXT_COLOR.light;
  const gridColor = isDarkMode ? GRID_COLOR.dark : GRID_COLOR.light;
  return {
    responsive: true,
    color: textColor,
    plugins: {
      legend: { display: true, position: "bottom", labels: { usePointStyle: true, boxWidth: 8 } }
    },
    elements: {
      bar: { borderRadius: 6 },
      line: { tension: 0.3, borderWidth: 2 },
      point: { radius: 3, hoverRadius: 5 }
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: textColor } },
      y: { beginAtZero: true, grid: { color: gridColor }, ticks: { color: textColor } }
    }
  };
}
