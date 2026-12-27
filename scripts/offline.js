import { readFileSync, writeFileSync } from "node:fs";

const read = (file) => readFileSync(file, "utf8");
const embed = (name) =>
  "data:image/webp;base64," +
  readFileSync("images/" + name + ".webp", "base64");
const images = Array.from({ length: 6 }, (_, i) => embed(i));
const style = read("style.css").replace("images/sky.webp", embed("sky"));
const library = read("src/astrava-deck.js").replace("export class", "class");
const demo = read("demo.js")
  .replace(/^import .*$/m, "")
  .replace(
    /const images = [\s\S]*?const worlds =/,
    () => "const images = " + JSON.stringify(images) + ";\nconst worlds =",
  );
const html = read("index.html")
  .replace(
    "<head>",
    () =>
      "<head>\n<!--\n" +
      read("LICENSE") +
      "\n" +
      read("images/NOTICE.md") +
      "\n-->",
  )
  .replace(/<link rel="stylesheet"[^>]*>/, () => "<style>" + style + "</style>")
  .replace(
    /<script type="module"[^>]*><\/script>/,
    () => "<script>(()=>{\n" + library + "\n" + demo + "\n})()</script>",
  );
if (
  !html.includes(images[0]) ||
  !html.includes("customElements.define") ||
  !html.includes("<style>")
)
  throw new Error("Offline bundle incomplete");
writeFileSync("Astrava.html", html);
