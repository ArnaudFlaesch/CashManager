import { Component, inject } from "@angular/core";

import { NotificationsList } from "@core/layout/header/notifications/notifications-list/notifications-list";

import { NotificationService } from "./notification-service";

@Component({
  selector: "cash-manager-notifications",
  templateUrl: "./notifications.html",
  imports: [NotificationsList],
  providers: [NotificationService]
})
export class Notifications {
  private readonly notificationService = inject(NotificationService);

  public readonly notificationsToDisplay = this.notificationService.notificationsToDisplay;
  public readonly unreadNotificationsForBadge = this.notificationService.unreadNotificationsCount;

  public async markNotificationAsRead(notificationId: number): Promise<void> {
    await this.notificationService.markNotificationAsRead(notificationId);
  }

  public async markAllNotificationsAsRead(): Promise<void> {
    await this.notificationService.markAllNotificationsAsRead();
  }
}
