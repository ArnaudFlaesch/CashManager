import { Component, DestroyRef, inject, viewChild } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { MatDialog } from "@angular/material/dialog";
import { MatIcon } from "@angular/material/icon";
import { MatTab, MatTabGroup, MatTabLabel } from "@angular/material/tabs";

import { Header } from "@core/layout/header/header";
import { ExpenseListByMonth } from "@features/home/expenses/expense-list-by-month/expense-list-by-month";
import { TotalExpenseByMonth } from "@features/home/expenses/total-expense-by-month/total-expense-by-month";
import { CreateLabel } from "@features/home/labels/create-label/create-label";
import { LabelList } from "@features/home/labels/label-list/label-list";
import { LabelService } from "@features/home/labels/label-service";
import { confirmWithModal } from "@shared/confirm-modal/confirm-modal";
import { ConfirmModalData } from "@shared/confirm-modal/confirm-modal-data";

@Component({
  selector: "cash-manager-home",
  templateUrl: "./home.html",
  styleUrl: "./home.scss",
  imports: [
    Header,
    MatTabGroup,
    MatTab,
    MatTabLabel,
    MatIcon,
    ExpenseListByMonth,
    TotalExpenseByMonth,
    CreateLabel,
    LabelList
  ],
  providers: [LabelService]
})
export class Home {
  private readonly labelService = inject(LabelService);
  private readonly dialog = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly labels = {
    monthExpenses: "Dépenses du mois",
    totalByMonth: "Total par mois",
    expenseLabels: "Étiquettes",
    deleteLabelDialog: {
      title: "Suppression d'un label",
      message: "Êtes-vous sûr de vouloir supprimer ce label ?"
    } satisfies ConfirmModalData
  };

  private readonly createLabelForm = viewChild(CreateLabel);

  public readonly expenseLabels = this.labelService.expenseLabels;
  public readonly isCreatingLabel = this.labelService.isCreatingLabel;

  public async addLabel(labelName: string): Promise<void> {
    if (await this.labelService.addLabel(labelName)) {
      this.createLabelForm()?.reset();
    }
  }

  public openDeleteLabelDialog(labelId: number): void {
    confirmWithModal(this.dialog, this.labels.deleteLabelDialog)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => void this.labelService.deleteLabel(labelId));
  }
}
