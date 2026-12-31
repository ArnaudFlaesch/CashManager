import { ComponentFixture } from "@angular/core/testing";

/** Element in which to search: the element rendered by a fixture, or any element or document. */
export type ElementRoot = ComponentFixture<unknown> | ParentNode;

function toParentNode(root: ElementRoot): ParentNode {
  return root instanceof ComponentFixture ? (root.nativeElement as HTMLElement) : root;
}

/** Element of the root that matches the selector, or null when there is none. */
export function queryElement(root: ElementRoot, selector: string): Element | null {
  return toParentNode(root).querySelector(selector);
}

/** Elements of the root that match the selector and are of the expected type. */
export function queryElements<T extends Element>(
  root: ElementRoot,
  selector: string,
  type: abstract new () => T
): T[] {
  return Array.from(toParentNode(root).querySelectorAll(selector)).filter(
    (element): element is T => element instanceof type
  );
}

/**
 * Element of the root that matches the selector.
 * Fails the test when there is none, or when it is not of the expected type.
 */
export function getElement<T extends Element>(
  root: ElementRoot,
  selector: string,
  type: abstract new () => T
): T {
  const element = queryElement(root, selector);
  if (!(element instanceof type)) {
    throw new Error(`No ${type.name} matches "${selector}"`);
  }
  return element;
}

/** Trimmed text of the element of the root that matches the selector, undefined when there is none. */
export function getText(root: ElementRoot, selector: string): string | undefined {
  return queryElement(root, selector)?.textContent.trim();
}
