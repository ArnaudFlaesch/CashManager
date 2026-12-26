import { inject, Service, signal } from "@angular/core";
import { rxResource } from "@angular/core/rxjs-interop";

import { ErrorHandlerService } from "@core/error-handler/error-handler-service";
import { NO_LABEL_ID_SELECTED } from "@features/home/labels/label";

import { ExpenseApi } from "./expense-api";
import { MonthlyExpenseTotal } from "./monthly-expense-total";

/** Total of the expenses of each month, of every label or of the selected one. */
@Service({ autoProvided: false })
export class MonthlyTotalService {
  private readonly expenseApi = inject(ExpenseApi);
  private readonly errorHandlerService = inject(ErrorHandlerService);

  private readonly ERROR_GETTING_TOTAL_EXPENSES =
    "Erreur lors de la récupération du total des dépenses.";

  /** Writable, as it is bound to the label filter. */
  public readonly selectedLabelId = signal(NO_LABEL_ID_SELECTED);
  private readonly totalsResource = rxResource({
    params: () => this.selectedLabelId(),
    stream: ({ params: labelId }) =>
      (labelId === NO_LABEL_ID_SELECTED
        ? this.expenseApi.getTotalExpensesByMonth()
        : this.expenseApi.getTotalExpensesByMonthByLabelId(labelId)
      ).pipe(
        this.errorHandlerService.catchError<MonthlyExpenseTotal[]>(
          this.ERROR_GETTING_TOTAL_EXPENSES,
          []
        )
      ),
    defaultValue: []
  });

  public readonly totalExpensesByMonth = this.totalsResource.value.asReadonly();
}
