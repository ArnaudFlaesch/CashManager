import { Component, inject, input } from "@angular/core";

import { ThemeService } from "@core/theme/theme-service";
import { MonthlyTotalService } from "@features/home/expenses/monthly-total-service";
import { TotalExpenseByMonthView } from "@features/home/expenses/total-expense-by-month-view/total-expense-by-month-view";
import { Label } from "@features/home/labels/label";

@Component({
  selector: "cash-manager-total-expense-by-month",
  templateUrl: "./total-expense-by-month.html",
  imports: [TotalExpenseByMonthView],
  providers: [MonthlyTotalService]
})
export class TotalExpenseByMonth {
  private readonly monthlyTotalService = inject(MonthlyTotalService);

  public readonly expenseLabels = input<Label[]>([]);

  public readonly selectedLabelId = this.monthlyTotalService.selectedLabelId;
  public readonly totalExpensesByMonth = this.monthlyTotalService.totalExpensesByMonth;
  public readonly isDarkMode = inject(ThemeService).isDarkMode;
}
