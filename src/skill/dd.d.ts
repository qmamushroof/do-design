// window.DD: the public API of templates/prototype/app.js. Shared by app.ts (defines it) and smoke/shoot (call it in the page).

interface DDRenderOptions {
  /** Element or selector (inside the container first) to focus after the re-render. */
  focus?: string | HTMLElement;
}

interface DDToastOptions {
  timeout?: number;
}

interface DDApi {
  /** Current ?state= value, "default" when absent. */
  readonly state: string;
  /** Every state named by a [data-state] block, "default" first. */
  states(): string[];
  announce(text: string): void;
  toast(text: string, options?: DDToastOptions): void;
  render(container: HTMLElement, html: string, options?: DDRenderOptions): void;
  disable(el: HTMLElement, reason?: string): void;
  enable(el: HTMLElement): void;
  scrollTo(el: Element): void;
  openDialog(dialog: HTMLDialogElement | null, opener?: Element | null): void;
}

interface Window {
  DD?: DDApi;
}
