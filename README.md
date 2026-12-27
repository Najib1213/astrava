# Astrava

**Five imaginary worlds. One reusable web component.**

[![Néréa, an ocean planet surrounded by golden rings, in the French Astrava atlas](images/preview.jpg)](https://github.com/Najib1213/astrava/releases/latest)

[Download the offline atlas](https://github.com/Najib1213/astrava/releases/latest) · [Component source](src/astrava-deck.js) · [Contributing](CONTRIBUTING.md)

## Explorer l’atlas

Téléchargez **Astrava.html** depuis la dernière version, puis ouvrez le fichier dans un navigateur moderne. Choisissez une planète sur la carte des soleils jumeaux, ouvrez son journal de bord ou passez au monde suivant avec les flèches du clavier. Sur mobile, faites glisser la planète.

Les cinq mondes, leurs mesures et les récits sont imaginaires. La démo fonctionne hors ligne, sans compte, sans suivi et sans service distant.

## Use the carousel in your project

`<astrava-deck>` is a browser-native carousel with no runtime dependencies. Drop in your own HTML. The component manages visibility, keyboard controls, pointer gestures and the thumbnail rail. You control slide layout and animation.

Copy [astrava-deck.js](src/astrava-deck.js) and its [MIT notice](LICENSE) into your project. Serve this example over HTTP.

```html
<script type="module" src="./astrava-deck.js"></script>

<astrava-deck aria-label="Trip journal">
  <article data-label="Day one">
    <h2>Arrival</h2>
    <p>We reached the lighthouse at dawn.</p>
  </article>
  <article data-label="Day two">
    <h2>Low tide</h2>
    <p>The road to the island appeared at noon.</p>
  </article>
</astrava-deck>

<style>
  astrava-deck::part(active) { color: teal; font-weight: bold; }
  astrava-deck::part(controls) { margin-top: 1rem; }
</style>
```

With a bundler, install directly from GitHub and import once on the client.

```sh
npm install github:Najib1213/astrava#v0.1.0
```

```js
import 'astrava-deck'

const deck = document.querySelector('astrava-deck')
deck.addEventListener('slidechange', ({detail}) => {
  console.log(detail.index, detail.slide.dataset.label)
})
deck.next()
```

### API

| Member | Behaviour |
| --- | --- |
| `index` | Zero-based property and attribute. Negative and oversized integers wrap. |
| `length` | Number of direct child elements. Read-only. |
| `previous()`, `next()`, `goTo(i)` | Navigate by one slide or jump to an integer index. |
| `slidechange` | Bubbling event on initial selection and when the active element changes. |
| `previous-label`, `next-label`, `controls-label` | Localize the control names. |
| `data-label`, `data-thumb` | Optional name and thumbnail URL on each slide. |
| `data-no-swipe` | Exclude a nested widget from swipe handling. |

Each direct child is a slide. Wrap text in an element. The deck manages the children’s `hidden` attributes and observes insertions, removals and label changes. Controls disappear when fewer than two slides remain. The host and its controls support **←**, **→**, **Home** and **End**. Focused form fields keep their own keyboard behaviour. Screen readers receive a polite status update. No autoplay.

Style via `::part(stage)`, `controls`, `rail`, `previous`, `next`, `item`, `active` and `thumbnail`. Set `--deck-glow` to change the current thumbnail’s glow. Use modern browsers with Web Components and Pointer Events. The module requires a DOM.

### Local development

Run `python3 -m http.server 3000` from the repository root and visit <http://localhost:3000>. Use `npm run offline` to generate the standalone demo with Node.js. See [the contributor guide](CONTRIBUTING.md) for browser tests.

### Rights

The software is [MIT licensed](LICENSE). The artwork, logo and screenshots are [all rights reserved](images/NOTICE.md). The component package ships without demo images.
