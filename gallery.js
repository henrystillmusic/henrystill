(() => {
  "use strict";
  const box = document.querySelector(".visual");
  if (!box) return;
  const original = box.querySelector("img");
  if (!original) return;

  // Local inventory: no external API request on page load.
  // Update this list whenever artwork is added to or removed from the gallery.
  const inventory = [
  "assets/artwork/gallery/Beyond%20Impermanence.webp",
  "assets/artwork/gallery/Fragments%20of%20Time.webp",
  "assets/artwork/gallery/Stairway%20Inside%20the%20Unknown%20I.webp",
  "assets/artwork/gallery/Stairway%20Inside%20the%20Unknown%20II.webp",
  "assets/artwork/gallery/The%20Architecture%20of%20Silence.webp"
];
  const initial = original.getAttribute("src");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const makeLayer = (img) => {
    const layer = document.createElement("div");
    layer.className = "art-layer";
    layer.append(img);
    box.append(layer);
    return layer;
  };
  const a = makeLayer(original);
  const b = makeLayer(document.createElement("img"));
  b.style.opacity = "0";
  b.setAttribute("aria-hidden", "true");
  b.firstChild.alt = "";
  b.firstChild.fetchPriority = "low";

  const setArt = (layer, src) => {
    layer.style.setProperty("--art", "url(" + JSON.stringify(src) + ")");
    layer.firstChild.alt = decodeURIComponent(src.split("/").pop()).replace(/\.[^.]+$/, "");
  };
  setArt(a, initial);
  let active = a, busy = false, index = 0;
  const images = inventory.filter(src => src !== initial);
  for (let i = images.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1));
    [images[i], images[k]] = [images[k], images[i]];
  }
  if (initial && inventory.includes(initial)) images.push(initial);

  async function show(src) {
    if (busy || active.firstChild.getAttribute("src") === src) return;
    busy = true;
    const next = active === a ? b : a;
    try {
      next.firstChild.fetchPriority = "low";
      next.firstChild.src = src;
      await next.firstChild.decode();
      setArt(next, src);
      next.style.opacity = "1";
      next.setAttribute("aria-hidden", "false");
      active.style.opacity = "0";
      active.setAttribute("aria-hidden", "true");
      active = next;
    } catch (e) {
      // A failed image must never replace the currently visible artwork.
    } finally {
      busy = false;
    }
  }

  async function init() {
    // Preserve the initial composition and avoid loading a second large image
    // during the critical rendering period. CSS crossfades remain unchanged.
    try { await original.decode(); } catch (e) {}
    if (images.length < 2 || reduce.matches) return;
    setInterval(() => {
      if (document.hidden || reduce.matches || busy) return;
      const src = images[index];
      index = (index + 1) % images.length;
      show(src);
    }, 18000);
  }
  init();
})();
