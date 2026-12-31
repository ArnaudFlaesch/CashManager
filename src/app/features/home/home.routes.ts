import { Routes } from "@angular/router";
import {
  BarController,
  BarElement,
  CategoryScale,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip
} from "chart.js";
import { provideCharts } from "ng2-charts";

import { Home } from "./home";

/**
 * Routes of the home page, loaded lazily so that Chart.js, used only there, stays out of the
 * initial bundle.
 */
export const homeRoutes: Routes = [
  {
    path: "",
    component: Home,
    providers: [
      // Only the bar (expenses by label) and line (total by month) charts are used, with their
      // own colors
      provideCharts({
        registerables: [
          BarController,
          BarElement,
          LineController,
          LineElement,
          PointElement,
          CategoryScale,
          LinearScale,
          Legend,
          Tooltip
        ],
        // Same font as the rest of the app (Nunito Sans, see _variables.scss)
        defaults: { font: { family: '"Nunito Sans", sans-serif' } }
      })
    ]
  }
];
