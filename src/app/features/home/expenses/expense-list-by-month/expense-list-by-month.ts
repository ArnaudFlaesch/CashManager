import { Component, DestroyRef, inject, input, viewChild } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { MatDialog } from "@angular/material/dialog";
import { MatIcon } from "@angular/material/icon";

import { ThemeService } from "@core/theme/theme-service";
import { CreateExpense } from "@features/home/expenses/create-expense/create-expense";
import { ExpenseListByMonthView } from "@features/home/expenses/expense-list-by-month-view/expense-list-by-month-view";
import { ExpenseService } from "@features/home/expenses/expense-service";
import { InsertExpensePayload } from "@features/home/expenses/insert-expense-payload";
import { Label } from "@features/home/labels/label";
import { confirmWithModal } from "@shared/confirm-modal/confirm-modal";
import { ConfirmModalData } from "@shared/confirm-modal/confirm-modal-data";

@Component({
  selector: "cash-manager-expense-list-by-month",
  templateUrl: "./expense-list-by-month.html",
  imports: [MatIcon, ExpenseListByMonthView, CreateExpense],
  providers: [ExpenseService]
})
export class ExpenseListByMonth {
  private readonly dialog = inject(MatDialog);
  private readonly expenseService = inject(ExpenseService);
  private readonly destroyRef = inject(DestroyRef);

  public readonly expenseLabels = input<Label[]>([]);

  protected readonly labels = {
    newExpense: "Nouvelle dépense",
    deleteExpenseDialog: {
      title: "Suppression d'une dépense",
      message: "Êtes-vous sûr de vouloir supprimer cette dépense ?"
    } satisfies ConfirmModalData
  };

  private readonly createExpenseForm = viewChild(CreateExpense);

  public readonly selectedMonth = this.expenseService.selectedMonth;
  public readonly expenses = this.expenseService.expenses;
  public readonly isCreatingExpense = this.expenseService.isCreatingExpense;
  public readonly isDarkMode = inject(ThemeService).isDarkMode;

  public async addExpense(newExpense: InsertExpensePayload): Promise<void> {
    if (await this.expenseService.addExpense(newExpense)) {
      // The date is kept for the next expense
      this.createExpenseForm()?.clearAmountAndLabel();
    }
  }

  public openDeleteExpenseModal(expenseId: number): void {
    confirmWithModal(this.dialog, this.labels.deleteExpenseDialog)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => void this.expenseService.deleteExpense(expenseId));
  }
}
