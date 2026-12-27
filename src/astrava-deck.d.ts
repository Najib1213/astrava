export class AstravaDeck extends HTMLElement {
  index: number;
  readonly length: number;
  next(): void;
  previous(): void;
  goTo(index: number): void;
}

export type SlideChangeEvent = CustomEvent<{ index: number; slide: Element }>;
declare global {
  interface HTMLElementTagNameMap {
    "astrava-deck": AstravaDeck;
  }
  interface HTMLElementEventMap {
    slidechange: SlideChangeEvent;
  }
}
