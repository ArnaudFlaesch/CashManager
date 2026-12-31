import { TestBed } from "@angular/core/testing";
import { MatDialog, MatDialogRef } from "@angular/material/dialog";
import { of } from "rxjs";
import type { MockInstance } from "vitest";

/** Spies on the opening of the dialogs, which are then closed with the given result. */
export function mockDialogResult(result: unknown): MockInstance<MatDialog["open"]> {
  const dialogRef = Object.create(MatDialogRef.prototype) as MatDialogRef<unknown>;
  vi.spyOn(dialogRef, "afterClosed").mockReturnValue(of(result));
  return vi.spyOn(TestBed.inject(MatDialog), "open").mockReturnValue(dialogRef);
}
