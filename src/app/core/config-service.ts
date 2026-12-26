import { DOCUMENT, inject, Service } from "@angular/core";

import { ErrorHandlerService } from "@core/error-handler/error-handler-service";
import { settleRequest } from "@shared/http/settle-request";

import { ConfigApi } from "./config-api";

/** Export of the user's data to a file, and import of such a file. */
@Service()
export class ConfigService {
  private readonly configApi = inject(ConfigApi);
  private readonly errorHandlerService = inject(ErrorHandlerService);
  private readonly document = inject(DOCUMENT);

  private readonly CONFIG_FILE_NAME = "cashManagerData.json";
  private readonly ERROR_MESSAGES = {
    exportConfiguration: "Erreur lors de l'export de la configuration.",
    importConfiguration: "Erreur lors de l'import de la configuration."
  };

  /** Saves the configuration on the user's computer, through a temporary link to its content. */
  public async downloadConfig(): Promise<void> {
    await settleRequest(
      this.configApi.exportConfig(),
      (config) => {
        const url = URL.createObjectURL(config);
        const link = this.document.createElement("a");
        link.href = url;
        link.download = this.CONFIG_FILE_NAME;
        link.click();
        URL.revokeObjectURL(url);
      },
      (error) => {
        this.errorHandlerService.handleError(error, this.ERROR_MESSAGES.exportConfiguration);
      }
    );
  }

  /** Resolves with true once the configuration is imported, errors are already handled. */
  public importConfig(file: File): Promise<boolean> {
    return settleRequest(
      this.configApi.importConfig(file),
      () => undefined,
      (error) => {
        this.errorHandlerService.handleError(error, this.ERROR_MESSAGES.importConfiguration);
      }
    );
  }
}
