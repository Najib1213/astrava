const template = document.createElement("template");
template.innerHTML = `
<style>
  :host { display:flex; flex-direction:column; min-width:0; }
  :host([hidden]), [hidden], ::slotted([hidden]) { display:none !important }
  section { position:relative; flex:1; min-height:0; touch-action:pan-y pinch-zoom }
  nav, .rail, button { display:flex; align-items:center; justify-content:center }
  nav { gap:clamp(8px,3vw,54px); }
  button { background:none; color:inherit; border:0; font:inherit; padding:0; cursor:pointer; }
  button:focus-visible { outline:2px solid currentColor; outline-offset:-2px }
  .arrow { flex:none; height:44px; width:44px; border:1px solid color-mix(in srgb,currentColor 30%,transparent); border-radius:50% }
  .arrow:hover { background:color-mix(in srgb,currentColor 12%,transparent) }
  .rail { overflow:auto; justify-content:safe center; scrollbar-width:thin }
  .tab { flex:none; flex-direction:column; gap:9px; padding:8px 16px; min-height:44px; opacity:.65; transition:opacity .25s }
  .tab:hover,.tab[aria-current] { opacity:1 }
  img { width:48px; height:48px; object-fit:cover; transition:transform .35s }
  .tab:hover img { transform:translateY(-3px) }
  .tab[aria-current] img { filter:drop-shadow(0 0 8px var(--deck-glow,#ffffff55)) }
  .live { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%) }
  @media (prefers-reduced-motion: reduce) { * {transition:none!important} }
</style>
<section part="stage"><slot></slot></section>
<nav part="controls">
  <button type="button" class="arrow" part="previous"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M21 12H3m7-7-7 7 7 7"/></svg></button>
  <div part="rail" class="rail"></div>
  <button type="button" class="arrow" part="next"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 12h18m-7-7 7 7-7 7"/></svg></button>
</nav>
<span class="live" role="status" aria-atomic="true"></span>`;

/** A dependency-free, manual carousel for arbitrary HTML slides. */
export class AstravaDeck extends HTMLElement {
  static observedAttributes = [
    "index",
    "previous-label",
    "next-label",
    "controls-label",
  ];
  #slides = [];
  #active;
  #start;
  #observer = new MutationObserver((records) => {
    if (
      records.some(
        (record) =>
          record.target === this ||
          (record.type === "attributes" && record.target.parentNode === this),
      )
    )
      this.#build();
  });
  #rail;
  #stage;

  constructor() {
    super();
    const root = this.attachShadow({ mode: "open" });
    root.append(template.content.cloneNode(true));
    this.#rail = root.querySelector(".rail");
    this.#stage = root.querySelector("section");
    root.querySelector("[part=previous]").onclick = () => this.previous();
    root.querySelector("[part=next]").onclick = () => this.next();
    this.addEventListener("keydown", (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target !== this)
        return;
      const actions = {
        ArrowLeft: () => this.previous(),
        ArrowRight: () => this.next(),
        Home: () => this.goTo(0),
        End: () => this.goTo(this.length - 1),
      };
      if (!Object.hasOwn(actions, e.key)) return;
      e.preventDefault();
      const moveFocus =
        this.shadowRoot.activeElement?.classList.contains("tab");
      actions[e.key]();
      if (moveFocus)
        this.#rail.children[this.index]?.focus({ preventScroll: true });
    });
    this.#stage.addEventListener("pointerdown", (e) => {
      this.#start = null;
      if (
        !e.isPrimary ||
        e.button !== 0 ||
        e
          .composedPath()
          .some((el) =>
            el.matches?.(
              "a,button,input,textarea,select,video,[contenteditable],[data-no-swipe]",
            ),
          )
      )
        return;
      this.#start = e;
      this.#stage.setPointerCapture(e.pointerId);
    });
    this.#stage.addEventListener("pointercancel", () => {
      this.#start = null;
    });
    this.#stage.addEventListener("pointerup", (e) => {
      const start = this.#start;
      this.#start = null;
      if (start?.pointerId !== e.pointerId) return;
      const dx = e.clientX - start.clientX;
      if (
        Math.abs(dx) > Math.max(42, Math.abs(e.clientY - start.clientY) * 1.5)
      )
        dx < 0 ? this.next() : this.previous();
    });
  }

  connectedCallback() {
    if (!this.hasAttribute("tabindex")) this.tabIndex = 0;
    if (!this.hasAttribute("role")) this.setAttribute("role", "region");
    this.#observer.observe(this, {
      childList: true,
      attributes: true,
      subtree: true,
      attributeFilter: ["data-label", "data-thumb"],
    });
    this.#build();
  }

  disconnectedCallback() {
    this.#observer.disconnect();
    this.#start = null;
  }

  attributeChangedCallback(name) {
    if (!this.isConnected) return;
    if (name === "index") this.#show();
    else this.#labels();
  }

  get length() {
    return this.#slides.length;
  }
  get index() {
    const n = Number(this.getAttribute("index"));
    return this.length && Number.isSafeInteger(n)
      ? ((n % this.length) + this.length) % this.length
      : 0;
  }
  set index(value) {
    this.goTo(value);
  }
  goTo(value) {
    if (!Number.isSafeInteger(value))
      throw new TypeError("Expected an integer slide index");
    this.setAttribute(
      "index",
      String(
        this.length
          ? ((value % this.length) + this.length) % this.length
          : value,
      ),
    );
  }
  next() {
    if (this.length) this.goTo(this.index + 1);
  }
  previous() {
    if (this.length) this.goTo(this.index - 1);
  }

  #labels() {
    const root = this.shadowRoot;
    root.querySelector("nav").ariaLabel =
      this.getAttribute("controls-label") || "Slides";
    root.querySelector("[part=previous]").ariaLabel =
      this.getAttribute("previous-label") || "Previous";
    root.querySelector("[part=next]").ariaLabel =
      this.getAttribute("next-label") || "Next";
  }

  #build() {
    this.#labels();
    this.#slides = Array.from(this.children);
    this.shadowRoot.querySelector("nav").hidden = this.length < 2;
    this.#rail.replaceChildren(
      ...this.#slides.map((slide, i) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "tab";
        button.part.add("item");
        if (slide.dataset.thumb) {
          const image = new Image();
          image.src = slide.dataset.thumb;
          image.alt = "";
          image.draggable = false;
          image.part.add("thumbnail");
          button.append(image);
        }
        button.append(slide.dataset.label || String(i + 1));
        button.onclick = () => this.goTo(i);
        return button;
      }),
    );
    this.#show();
  }

  #show() {
    const index = this.index;
    const active = this.#slides[index];
    this.#slides.forEach((slide, i) => {
      slide.hidden = i !== index;
      const button = this.#rail.children[i];
      if (i === index) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
      button.part.toggle("active", i === index);
    });
    if (!active) {
      this.#active = undefined;
      this.shadowRoot.querySelector(".live").textContent = "";
      return;
    }
    const tab = this.#rail.children[index];
    const rect = tab.getBoundingClientRect();
    const bounds = this.#rail.getBoundingClientRect();
    if (rect.left < bounds.left || rect.right > bounds.right)
      this.#rail.scrollLeft +=
        rect.left - bounds.left + (rect.width - bounds.width) / 2;
    this.shadowRoot.querySelector(".live").textContent =
      index + 1 + " / " + this.length + " · " + tab.textContent;
    if (this.#active === active) return;
    this.#active = active;
    this.dispatchEvent(
      new CustomEvent("slidechange", {
        bubbles: true,
        composed: true,
        detail: { index, slide: active },
      }),
    );
  }
}

if (!customElements.get("astrava-deck"))
  customElements.define("astrava-deck", AstravaDeck);
