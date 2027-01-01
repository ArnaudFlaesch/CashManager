import { provideHttpClient } from "@angular/common/http";
import { HttpTestingController, provideHttpClientTesting } from "@angular/common/http/testing";
import { TestBed } from "@angular/core/testing";
import { type MockInstance, vi } from "vitest";

import { ErrorHandlerService } from "@core/error-handler/error-handler-service";
import { environment } from "@environments/environment";
import { nextMacrotask } from "@testing/next-macrotask";

import { AppNotification, NotificationType } from "./app-notification";
import { NotificationService } from "./notification-service";

describe("NotificationService", () => {
  const notificationsUrl = `${environment.backendUrl}/notifications`;
  const notifications: AppNotification[] = [
    {
      id: 1,
      message: "Recent",
      notificationDate: "2024-01-03T10:00:00Z",
      notificationType: NotificationType.INFO,
      isRead: false
    },
    {
      id: 2,
      message: "Older",
      notificationDate: "2024-01-02T10:00:00Z",
      notificationType: NotificationType.WARN,
      isRead: true
    },
    {
      id: 3,
      message: "Oldest",
      notificationDate: "2024-01-01T10:00:00Z",
      notificationType: NotificationType.INFO,
      isRead: false
    }
  ];

  let store: NotificationService;
  let httpTestingController: HttpTestingController;
  let handleErrorSpy: MockInstance<ErrorHandlerService["handleError"]>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [NotificationService, provideHttpClient(), provideHttpClientTesting()]
    });
    handleErrorSpy = vi
      .spyOn(TestBed.inject(ErrorHandlerService), "handleError")
      .mockImplementation(() => undefined);
    httpTestingController = TestBed.inject(HttpTestingController);
    store = TestBed.inject(NotificationService);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  /** Answers the request of the notifications, then lets the service receive them. */
  async function loadNotifications(content: AppNotification[]): Promise<void> {
    TestBed.tick();
    httpTestingController.expectOne(notificationsUrl).flush({ content });
    await nextMacrotask();
  }

  it("Should load the notifications and count the unread ones", async () => {
    await loadNotifications(notifications);
    expect(store.notifications()).toEqual(notifications);
    expect(store.unreadNotificationsCount()).toBe(2);
  });

  it("Should display the day and month of the old notifications, with the icon of their type", async () => {
    await loadNotifications(notifications);
    expect(
      store
        .notificationsToDisplay()
        .map(({ notificationDateToDisplay, notificationTypeToDisplay }) => [
          notificationDateToDisplay,
          notificationTypeToDisplay
        ])
    ).toEqual([
      ["03/01", "info"],
      ["02/01", "warning"],
      ["01/01", "info"]
    ]);
  });

  it("Should display no notification when they can't be loaded", async () => {
    TestBed.tick();
    httpTestingController
      .expectOne(notificationsUrl)
      .flush(null, { status: 500, statusText: "Server error" });
    await nextMacrotask();
    expect(store.notifications()).toEqual([]);
    expect(handleErrorSpy).toHaveBeenCalledWith(
      expect.anything(),
      "Erreur lors de la récupération des notifications."
    );
  });

  it("Should mark a notification as read, keeping the most recent first", async () => {
    await loadNotifications(notifications);
    const marked = store.markNotificationAsRead(3);
    const request = httpTestingController.expectOne(`${notificationsUrl}/read`);
    expect(request.request.body).toEqual({ notificationIds: [3] });
    request.flush([{ ...notifications[2], isRead: true }]);
    await marked;
    expect(store.notifications().map((notification) => notification.id)).toEqual([1, 2, 3]);
    expect(store.unreadNotificationsCount()).toBe(1);
  });

  it("Should only send the unread notifications when all are marked as read", async () => {
    await loadNotifications(notifications);
    const marked = store.markAllNotificationsAsRead();
    const request = httpTestingController.expectOne(`${notificationsUrl}/read`);
    expect(request.request.body).toEqual({ notificationIds: [1, 3] });
    request.flush(null, { status: 500, statusText: "Server error" });
    await marked;
    expect(store.unreadNotificationsCount()).toBe(2);
    expect(handleErrorSpy).toHaveBeenCalledWith(
      expect.anything(),
      "Erreur lors du traitement de la requête."
    );
  });
});
