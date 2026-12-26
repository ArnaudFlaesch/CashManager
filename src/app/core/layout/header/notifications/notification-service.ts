import { computed, inject, Service } from "@angular/core";
import { rxResource } from "@angular/core/rxjs-interop";
import { isToday } from "date-fns";
import { catchError, map, of } from "rxjs";

import { ErrorHandlerService } from "@core/error-handler/error-handler-service";
import { settleRequest } from "@shared/http/settle-request";

import { AppNotification, NotificationToDisplay, NotificationType } from "./notification";
import { NotificationApi } from "./notification-api";

/** Notifications of the administrators, most recent first. */
@Service({ autoProvided: false })
export class NotificationService {
  private readonly notificationApi = inject(NotificationApi);
  private readonly errorHandlerService = inject(ErrorHandlerService);

  private readonly ERROR_MARKING_NOTIFICATION_AS_READ = "Erreur lors du traitement de la requête.";

  private readonly NOTIFICATION_TYPE_ICONS: Record<NotificationType, string> = {
    [NotificationType.INFO]: "info",
    [NotificationType.WARN]: "warning"
  };

  private readonly notificationsResource = rxResource({
    stream: () =>
      this.notificationApi.getNotifications().pipe(
        map((page) => page.content),
        catchError(() => of([]))
      ),
    defaultValue: [] as AppNotification[]
  });

  public readonly notificationsToDisplay = computed<NotificationToDisplay[]>(() =>
    this.notificationsResource.value().map((notification) => ({
      ...notification,
      notificationDateToDisplay: this.computeDateToDisplay(notification.notificationDate),
      notificationTypeToDisplay: this.NOTIFICATION_TYPE_ICONS[notification.notificationType]
    }))
  );
  public readonly unreadNotificationsCount = computed(
    () => this.notificationsResource.value().filter((notification) => !notification.isRead).length
  );

  public markAllAsRead(): Promise<void> {
    return this.markAsRead(this.notificationsResource.value().map((notif) => notif.id));
  }

  public async markAsRead(notificationIds: number[]): Promise<void> {
    await settleRequest(
      this.notificationApi.markNotificationAsRead(notificationIds),
      (updatedNotifications) => {
        const updatedIds = new Set(updatedNotifications.map((notif) => notif.id));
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
        this.errorHandlerService.handleError(error, this.ERROR_MARKING_NOTIFICATION_AS_READ);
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
