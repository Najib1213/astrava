import "./src/astrava-deck.js";

const images = Array.from({ length: 6 }, (_, i) => "images/" + i + ".webp");
const worlds = [
  {
    name: "Néréa",
    type: "Géante océanique",
    color: "#87e7e1",
    intro:
      "Un océan turquoise sans rivage, ceinturé de glace et de poussière d’or. Sous les nuages, les marées remontent jusqu’au ciel.",
    stats: ["−18 °C", "1,4 g", "12"],
    orbit: 3,
    title: "La pluie inversée",
    log: "À l’approche des deux plus grandes lunes, l’océan se soulève en colonnes. À travers le hublot, j’ai vu une baleine d’argent monter à hauteur de la sonde. Elle est restée en suspension pendant onze secondes.",
    note: "La prochaine marée haute passera au-dessus de notre trajectoire. Nous prenons de l’altitude.",
  },
  {
    name: "Solis",
    type: "Désert minéral",
    color: "#ffb27b",
    intro:
      "Deux soleils balaient les dunes de cuivre. Au crépuscule, des milliers de cristaux restituent la lumière du jour.",
    stats: ["64 °C", "0,8 g", "02"],
    orbit: 2,
    title: "Les trois couchants",
    log: "Nous avons vu les deux soleils disparaître à six minutes d’intervalle. Puis une troisième lueur a glissé sous nos pieds. D’un bout à l’autre de la vallée, chaque grain de sable portait un petit soleil.",
    note: "On peut lire à même le sol, deux heures après la tombée de la nuit.",
  },
  {
    name: "Vélia",
    type: "Géante gazeuse",
    color: "#d5b2ff",
    intro:
      "Un cyclone couleur lilas tourne depuis mille ans. Dans son œil immobile flotte un archipel de roches aimantées.",
    stats: ["−92 °C", "2,3 g", "27"],
    orbit: 4,
    title: "Le port suspendu",
    log: "Nous avons coupé les moteurs au centre de la tempête. Les îlots montaient et descendaient si lentement que j’ai cru voir un port à marée basse. Une boussole oubliée sur le pont s’est dressée sur sa pointe.",
    note: "Le nord est quelque part au-dessus de nous.",
  },
  {
    name: "Iska",
    type: "Monde glaciaire",
    color: "#b6ddff",
    intro:
      "Sous une banquise bleue de mille mètres, des courants chauds tracent des constellations visibles depuis l’orbite.",
    stats: ["−146 °C", "0,6 g", "04"],
    orbit: 5,
    title: "Un ciel sous la glace",
    log: "J’ai mis une heure à comprendre pourquoi nos cartes ne correspondaient plus aux étoiles. En quittant le poste de pilotage, j’avais inversé la caméra. Nous regardions le fond de l’océan.",
    note: "Trois points de lumière viennent de se détacher du groupe. Ils suivent notre sonde.",
  },
  {
    name: "Pyra",
    type: "Monde volcanique",
    color: "#ff956d",
    intro:
      "Des fleuves de lave découpent la croûte noire. Chaque nuit, le volcan polaire projette une aurore de braises.",
    stats: ["812 °C", "1,1 g", "01"],
    orbit: 1,
    title: "La seconde aiguille",
    log: "Toutes les soixante et une secondes, une bulle rouge éclate au sommet du pôle. L’onde se propage en anneaux parfaits jusqu’à l’équateur. Après six heures, nous avons réglé nos montres sur le volcan.",
    note: "La dernière impulsion a eu deux secondes de retard.",
  },
];

const deck = document.querySelector("astrava-deck");
const dialog = document.querySelector("dialog");
const panel = document.querySelector("#panel");
const serial = (i) => String(i + 1).padStart(2, "0");
const icons = [
  '<path d="M9 13.5V5a3 3 0 0 1 6 0v8.5a5 5 0 1 1-6 0ZM12 9v8"/><circle cx="12" cy="17" r="1"/>',
  '<path d="M12 2v13m-5-5 5 5 5-5M4 17q8 6 16 0"/>',
  '<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/><path d="M17 3v6m-3-3h6"/>',
];
const labels = ["Température", "Gravité", "Lunes"];
const svg = (path) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true">' + path + "</svg>";
const arrow = svg('<path d="M3 12h18m-7-7 7 7-7 7"/>');

worlds.forEach((world, i) => {
  const article = document.createElement("article");
  article.dataset.thumb = images[i];
  article.dataset.label = world.name;
  article.innerHTML = `
    <div class="space" aria-hidden="true">
      <div class="halo"></div>
      <img class="planet" src="${images[i]}" draggable="false" alt="">
      <img class="moon" src="${images[5]}" draggable="false" alt="">
    </div>
    <div class="copy">
      <div class="kicker">AST–${serial(i)} <i></i> ${world.type}</div>
      <h1>${world.name}</h1>
      <p>${world.intro}</p>
      <dl>${labels.map((label, j) => `<div><dt>${svg(icons[j])}${label}</dt><dd>${world.stats[j]}</dd></div>`).join("")}</dl>
      <button class="open">Journal de bord ${arrow}</button>
    </div>`;
  article.querySelector("button").onclick = () => {
    panel.innerHTML = `
      <div class="kicker">Journal de bord <i></i> ${world.name}</div>
      <h2 id="heading">${world.title}</h2>
      <p>${world.log}</p><p>${world.note}</p>
      <button class="open" id="more">Prochaine planète ${arrow}</button>`;
    panel.querySelector("button").onclick = () => {
      dialog.close();
      deck.next();
      deck.focus({ preventScroll: true });
    };
    dialog.showModal();
  };
  deck.append(article);
});

function tint(i) {
  document.body.style.setProperty("--accent", worlds[i].color);
}
tint(0);
deck.addEventListener("slidechange", (e) => tint(e.detail.index));

document.querySelector("#map").onclick = () => {
  panel.innerHTML = `
    <div class="kicker">Carte du système</div>
    <h2 id="heading">Les soleils jumeaux</h2>
    <div class="system"><div class="suns"></div></div>`;
  const system = panel.querySelector(".system");
  worlds.forEach(({ name, orbit, color }, i) => {
    const ring = document.createElement("div");
    ring.className = "orbit";
    ring.style.width = 20 + 14 * orbit + "%";
    const target = document.createElement("button");
    const angle = [3.65, 5.3, 0.24, 2.4, 1.3][i];
    target.style.left = 50 + (10 + 7 * orbit) * Math.cos(angle) + "%";
    target.style.top = 50 + (10 + 7 * orbit) * Math.sin(angle) + "%";
    target.style.color = color;
    target.innerHTML = `<img src="${images[i]}" alt="">${name}`;
    target.onclick = () => {
      dialog.close();
      deck.goTo(i);
      deck.focus({ preventScroll: true });
    };
    system.append(ring, target);
  });
  dialog.showModal();
};
document.querySelector("#close").onclick = () => dialog.close();
dialog.onclick = (e) => {
  const r = dialog.getBoundingClientRect();
  if (
    e.clientX < r.left ||
    e.clientX > r.right ||
    e.clientY < r.top ||
    e.clientY > r.bottom
  )
    dialog.close();
};
document.addEventListener("keydown", (e) => {
  if (
    e.target.closest?.("input,textarea,select,[contenteditable]") ||
    dialog.open ||
    e.defaultPrevented ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    e.shiftKey
  )
    return;
  if (e.key === "ArrowRight") deck.next();
  if (e.key === "ArrowLeft") deck.previous();
});
const full = document.querySelector("#full");
full.hidden = !document.fullscreenEnabled;
full.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    full.hidden = true;
  }
};
document.onfullscreenchange = () => {
  full.title = full.ariaLabel = document.fullscreenElement
    ? "Quitter le plein écran"
    : "Plein écran";
};
