import { Component, inject, signal } from "@angular/core";
import { MatButton } from "@angular/material/button";
import {
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle
} from "@angular/material/dialog";

import { ConfigService } from "@core/config-service";

@Component({
  selector: "cash-manager-import-config-modal",
  templateUrl: "./import-config-modal.html",
  imports: [MatDialogTitle, MatDialogContent, MatDialogActions, MatButton, MatDialogClose]
})
export class ImportConfigModal {
  private readonly configService = inject(ConfigService);
  private readonly dialogRef = inject<MatDialogRef<ImportConfigModal>>(MatDialogRef);

  protected readonly labels = {
    title: "Importer la configuration",
    selectFile: "Sélectionner un fichier de configuration",
    cancel: "Annuler",
    import: "Importer"
  };

  public readonly fileToUpload = signal<File | null>(null);

  public selectFile(input: HTMLInputElement): void {
    this.fileToUpload.set(input.files?.[0] ?? null);
  }

  public async upload(): Promise<void> {
    const fileToUpload = this.fileToUpload();
    if (fileToUpload && (await this.configService.importConfig(fileToUpload))) {
      this.dialogRef.close();
      window.location.reload();
    }
  }
}
