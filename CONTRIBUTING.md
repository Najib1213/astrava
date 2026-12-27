# Contributing to Astrava

Reports and pull requests in French or English are welcome.

## Test locally

Use Node.js 22 or later. From the repository root, run

```sh
npm ci
npx playwright install chromium
npm test
npm run format
npm run offline
```

If Chromium is already installed, you can skip the browser download and run
`CHROMIUM_PATH=/usr/bin/chromium npm test` on Linux. Tests intercept the demo
requests locally. No server, API key or GitHub token is needed.

## Making changes

- Keep the reusable component in `src/` independent from the planet demo. Update the TypeScript declarations and README for public API changes.
- For a bug, include the smallest HTML example that reproduces it, the browser version and the expected result. Add a regression test in `test/deck.test.js`.
- Check keyboard focus, touch gestures and reduced motion. For layout work include before and after screenshots at phone and desktop widths.
- Keep generated HTML, installed dependencies and package archives out of commits.
- Submit one focused pull request with your test results. Only contribute code you may share under MIT. The demo artwork is reserved.

Useful starting points include right-to-left navigation, more browser coverage and additional examples using text-only slides.
