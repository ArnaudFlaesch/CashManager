import { computed, inject, Service } from "@angular/core";
import { rxResource } from "@angular/core/rxjs-interop";
import { isToday } from "date-fns";
import { map } from "rxjs";

import { ErrorHandlerService } from "@core/error-handler/error-handler-service";
import { settleRequest } from "@shared/http/settle-request";

import { AppNotification, NotificationToDisplay, NotificationType } from "./app-notification";
import { NotificationApi } from "./notification-api";

/** Notifications of the administrators, most recent first, provided by the Notifications component. */
@Service({ autoProvided: false })
export class NotificationService {
  private readonly notificationApi = inject(NotificationApi);
  private readonly errorHandlerService = inject(ErrorHandlerService);

  private readonly ERROR_MESSAGES = {
    gettingNotifications: "Erreur lors de la récupération des notifications.",
    markingNotificationAsRead: "Erreur lors du traitement de la requête."
  };

  private readonly NOTIFICATION_TYPE_ICONS: Record<NotificationType, string> = {
    [NotificationType.INFO]: "info",
    [NotificationType.WARN]: "warning"
  };

  private readonly notificationsResource = rxResource({
    stream: () =>
      this.notificationApi.getNotifications().pipe(
        map((page) => page.content),
        this.errorHandlerService.catchError(this.ERROR_MESSAGES.gettingNotifications, [])
      ),
    defaultValue: [] as AppNotification[]
  });

  public readonly notifications = this.notificationsResource.value.asReadonly();
  public readonly notificationsToDisplay = computed<NotificationToDisplay[]>(() =>
    this.notifications().map((notification) => ({
      ...notification,
      notificationDateToDisplay: this.computeDateToDisplay(notification.notificationDate),
      notificationTypeToDisplay: this.NOTIFICATION_TYPE_ICONS[notification.notificationType]
    }))
  );
  public readonly unreadNotificationsCount = computed(
    () => this.notifications().filter((notification) => !notification.isRead).length
  );

  public markNotificationAsRead(notificationId: number): Promise<void> {
    return this.markNotificationsAsRead([notificationId]);
  }

  public markAllNotificationsAsRead(): Promise<void> {
    // Only the unread notifications are sent, the read ones would not change
    return this.markNotificationsAsRead(
      this.notifications()
        .filter((notification) => !notification.isRead)
        .map((notification) => notification.id)
    );
  }

  private async markNotificationsAsRead(notificationIds: number[]): Promise<void> {
    await settleRequest(
      this.notificationApi.markNotificationAsRead(notificationIds),
      (updatedNotifications) => {
        const updatedIds = new Set(updatedNotifications.map((notification) => notification.id));
        this.notificationsResource.value.update((notifications) =>
          [
            ...notifications.filter((notification) => !updatedIds.has(notification.id)),
            ...updatedNotifications
          ].toSorted(
            (notifA, notifB) =>
              Date.parse(notifB.notificationDate) - Date.parse(notifA.notificationDate)
          )
        );
      },
      (error) => {
        this.errorHandlerService.handleError(error, this.ERROR_MESSAGES.markingNotificationAsRead);
      }
    );
  }

  /** Time of today's notifications, day and month of the older ones. */
  private computeDateToDisplay(date: string): string {
    const parsedDate = new Date(date);
    return isToday(parsedDate)
      ? parsedDate.toLocaleTimeString("fr", { hour: "2-digit", minute: "2-digit" })
      : parsedDate.toLocaleString("fr", { day: "2-digit", month: "2-digit" });
  }
}
