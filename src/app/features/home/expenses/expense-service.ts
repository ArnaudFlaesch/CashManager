import { computed, inject, Service, signal } from "@angular/core";
import { rxResource } from "@angular/core/rxjs-interop";
import { endOfMonth, startOfMonth } from "date-fns";

import { ErrorHandlerService } from "@core/error-handler/error-handler-service";
import { settleRequest } from "@shared/http/settle-request";

import { Expense } from "./expense";
import { ExpenseApi } from "./expense-api";
import { InsertExpensePayload } from "./insert-expense-payload";

/** Expenses of the selected month, reloaded when another month is selected. */
@Service({ autoProvided: false })
export class ExpenseService {
  private readonly expenseApi = inject(ExpenseApi);
  private readonly errorHandlerService = inject(ErrorHandlerService);

  private readonly ERROR_MESSAGES = {
    creatingExpense: "Erreur lors de l'ajout de la dépense.",
    deletingExpense: "Erreur lors de la suppression de la dépense.",
    gettingExpenses: "Erreur lors de la récupération des dépenses."
  };

  /** Writable, as it is bound to the month picker. Any day of the month may be typed in it. */
  public readonly selectedMonth = signal(startOfMonth(new Date()));
  private readonly month = computed(() => startOfMonth(this.selectedMonth()), {
    equal: (monthA, monthB) => monthA.getTime() === monthB.getTime()
  });
  private readonly expensesResource = rxResource({
    params: () => this.month(),
    stream: ({ params: month }) =>
      this.expenseApi
        .getExpensesAtMonth(month, endOfMonth(month))
        .pipe(
          this.errorHandlerService.catchError<Expense[]>(this.ERROR_MESSAGES.gettingExpenses, [])
        ),
    defaultValue: []
  });
  private readonly creatingExpense = signal(false);

  public readonly expenses = this.expensesResource.value.asReadonly();
  public readonly isCreatingExpense = this.creatingExpense.asReadonly();

  /** Resolves with true once the expense is created, errors are already handled. */
  public async addExpense(newExpense: InsertExpensePayload): Promise<boolean> {
    this.creatingExpense.set(true);
    const isCreated = await settleRequest(
      this.expenseApi.addExpense(newExpense),
      (createdExpense) => {
        this.expensesResource.value.update((expenses) => [...expenses, createdExpense]);
      },
      (error) => {
        this.errorHandlerService.handleError(error, this.ERROR_MESSAGES.creatingExpense);
      }
    );
    this.creatingExpense.set(false);
    return isCreated;
  }

  public async deleteExpense(expenseId: number): Promise<void> {
    await settleRequest(
      this.expenseApi.deleteExpense(expenseId),
      () => {
        this.expensesResource.value.update((expenses) =>
          expenses.filter((expense) => expense.id !== expenseId)
        );
      },
      (error) => {
        this.errorHandlerService.handleError(error, this.ERROR_MESSAGES.deletingExpense);
      }
    );
  }
}
