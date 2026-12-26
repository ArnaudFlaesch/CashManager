import { NgOptimizedImage } from "@angular/common";
import { Component, inject } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { Router } from "@angular/router";

import { AuthService } from "@core/auth/auth-service";
import { ConfigService } from "@core/config-service";
import { HeaderActions } from "@core/layout/header/header-actions/header-actions";
import { ImportConfigModal } from "@core/layout/header/import-config-modal/import-config-modal";
import { Notifications } from "@core/layout/header/notifications/notifications";
import { ThemeService } from "@core/theme/theme-service";

@Component({
  selector: "cash-manager-header",
  templateUrl: "./header.html",
  styleUrl: "./header.scss",
  imports: [NgOptimizedImage, HeaderActions, Notifications]
})
export class Header {
  private readonly dialog = inject(MatDialog);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly configService = inject(ConfigService);
  private readonly themeService = inject(ThemeService);

  protected readonly labels = {
    appName: "CashManager"
  };

  private readonly IMPORT_CONFIG_MODAL_WIDTH = "640px";

  public readonly isDarkMode = this.themeService.isDarkMode;
  public readonly canUserSeeNotifications = this.authService.isUserAdmin;

  public downloadConfig(): void {
    void this.configService.downloadConfig();
  }

  public openImportConfigModal(): void {
    this.dialog.open(ImportConfigModal, { width: this.IMPORT_CONFIG_MODAL_WIDTH });
  }

  public toggleTheme(isToggleChecked: boolean): void {
    this.themeService.selectDarkMode(isToggleChecked);
  }

  public async logout(): Promise<void> {
    this.authService.logout();
    await this.router.navigate(["login"]);
  }
}
