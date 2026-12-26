import { inject, Service, signal } from "@angular/core";
import { rxResource } from "@angular/core/rxjs-interop";

import { ErrorHandlerService } from "@core/error-handler/error-handler-service";
import { settleRequest } from "@shared/http/settle-request";

import { Label } from "./label";
import { LabelApi } from "./label-api";

/** Labels of the user: loaded with the component providing the store, then kept up to date. */
@Service({ autoProvided: false })
export class LabelService {
  private readonly labelApi = inject(LabelApi);
  private readonly errorHandlerService = inject(ErrorHandlerService);

  private readonly ERROR_MESSAGES = {
    creatingLabel: "Erreur lors de l'ajout du label.",
    deletingLabel: "Erreur lors de la suppression du label.",
    gettingLabels: "Erreur lors de la récupération des labels."
  };

  private readonly labelsResource = rxResource({
    stream: () =>
      this.labelApi
        .getLabels()
        .pipe(this.errorHandlerService.catchError<Label[]>(this.ERROR_MESSAGES.gettingLabels, [])),
    defaultValue: []
  });
  private readonly creatingLabel = signal(false);

  public readonly expenseLabels = this.labelsResource.value.asReadonly();
  public readonly isCreatingLabel = this.creatingLabel.asReadonly();

  /** Resolves with true once the label is created, errors are already handled. */
  public async addLabel(labelName: string): Promise<boolean> {
    this.creatingLabel.set(true);
    const isCreated = await settleRequest(
      this.labelApi.addLabel(labelName),
      (insertedLabel) => {
        this.labelsResource.value.update((labels) => [...labels, insertedLabel]);
      },
      (error) => {
        this.errorHandlerService.handleError(error, this.ERROR_MESSAGES.creatingLabel);
      }
    );
    this.creatingLabel.set(false);
    return isCreated;
  }

  public async deleteLabel(labelId: number): Promise<void> {
    await settleRequest(
      this.labelApi.deleteLabel(labelId),
      () => {
        this.labelsResource.value.update((labels) =>
          labels.filter((label) => label.id !== labelId)
        );
      },
      (error) => {
        this.errorHandlerService.handleError(error, this.ERROR_MESSAGES.deletingLabel);
      }
    );
  }
}
