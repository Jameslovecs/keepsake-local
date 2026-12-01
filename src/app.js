import { categories, classify, matches } from "./classify.js";
const $ = (id) => document.getElementById(id);
let docs = [],
  category = "All documents",
  filter = "all",
  selected = null,
  busy = false,
  worker = null,
  timer;
const icons = ["▦", "▣", "◎", "◇", "▤", "▧"];
const sampleData = [
  [
    "Passport · Alex Morgan",
    "Identity",
    "SAMPLE — NOT A VALID DOCUMENT\nPassport\nAlex Morgan\nDate of issue: 12 May 2021\nDate of expiry: 11 May 2031",
    "PASSPORT",
    true,
  ],
  [
    "Employment authorization",
    "Immigration",
    "SAMPLE — NOT A VALID DOCUMENT\nEmployment Authorization Card\nAlex Morgan\nCategory C03B\nCard expires: 30 June 2027",
    "Work, in order.",
    false,
  ],
  [
    "Auto insurance · 2026",
    "Insurance",
    "SAMPLE — NOT A VALID DOCUMENT\nAutomobile insurance\nAlex Morgan\nCoverage period: January 2026 to January 2027\nVehicle: Blue sedan",
    "Auto insurance",
    true,
  ],
  [
    "Travel visa · Japan",
    "Immigration",
    "SAMPLE — NOT A VALID DOCUMENT\nJapan travel visa\nAlex Morgan\nIssued: 14 March 2025",
    "A new chapter.",
    false,
  ],
  [
    "Home insurance · 2025",
    "Insurance",
    "SAMPLE — NOT A VALID DOCUMENT\nHome insurance\nAlex Morgan\nCoverage period: January 2025 to January 2026",
    "Home, covered.",
    false,
  ],
  [
    "Bank statement · October",
    "Financial",
    "SAMPLE — NOT A VALID DOCUMENT\nBank statement\nAlex Morgan\nStatement period: October 2026\nFictional sample; no real account details.",
    "Everyday finances",
    false,
  ],
];
function el(tag, className, text) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  if (text !== undefined) n.textContent = text;
  return n;
}
function toast(message) {
  $("toast").textContent = message;
  $("toast").hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => ($("toast").hidden = true), 4500);
}
function sampleArt(doc) {
  const p = el("div", "sample-document");
  p.append(
    el("div", "doc-kicker", "FICTIONAL SAMPLE"),
    el("strong", "", doc.art || doc.category),
    el("div", "doc-lines"),
  );
  return p;
}
function render() {
  $("navigation").replaceChildren();
  categories.forEach((c, i) => {
    const b = el("button", "nav-item" + (category === c ? " active" : ""));
    b.append(
      el("span", "nav-icon", icons[i]),
      el("span", "", c),
      el(
        "span",
        "nav-count",
        String(
          c === categories[0]
            ? docs.length
            : docs.filter((d) => d.category === c).length,
        ),
      ),
    );
    b.setAttribute("aria-pressed", String(category === c));
    b.onclick = () => {
      category = c;
      render();
    };
    $("navigation").append(b);
  });
  let visible = docs.filter(
    (d) =>
      (category === categories[0] || d.category === category) &&
      (filter !== "favorites" || d.favorite) &&
      (filter !== "review" || d.review) &&
      matches(d, $("search").value),
  );
  visible.sort((a, b) =>
    $("sort").value === "name"
      ? a.name.localeCompare(b.name)
      : $("sort").value === "category"
        ? a.category.localeCompare(b.category)
        : b.added - a.added,
  );
  $("section-title").replaceChildren(
    document.createTextNode(
      category === categories[0] ? "Your library " : category + " ",
    ),
    el("span", "", String(visible.length)),
  );
  $("library-caption").textContent = docs.some((d) => d.sample)
    ? "Includes fictional samples. Import your own photos to make it yours."
    : "A clearer view of what matters.";
  $("grid").replaceChildren();
  for (const doc of visible) {
    const card = el("article", "card");
    const open = el("button", "card-open");
    open.setAttribute("aria-label", "Open " + doc.name);
    const thumb = el("div", "thumbnail " + doc.category);
    if (doc.url) {
      const img = el("img");
      img.src = doc.url;
      img.alt = "";
      thumb.append(img);
    } else thumb.append(sampleArt(doc));
    const info = el("div", "card-info");
    info.append(el("h3", "", doc.name));
    const meta = el("div", "card-meta");
    meta.append(
      el("span", "tag", doc.category),
      el(
        "span",
        "",
        doc.sample ? "Sample" : doc.review ? "Needs review" : "Reviewed",
      ),
    );
    info.append(meta);
    open.append(thumb, info);
    open.onclick = () => openDetail(doc.id);
    const fav = el(
      "button",
      "favorite" + (doc.favorite ? " selected" : ""),
      doc.favorite ? "★" : "☆",
    );
    fav.setAttribute(
      "aria-label",
      (doc.favorite ? "Unfavorite " : "Favorite ") + doc.name,
    );
    fav.setAttribute("aria-pressed", String(doc.favorite));
    fav.onclick = () => {
      doc.favorite = !doc.favorite;
      render();
    };
    card.append(open, fav);
    $("grid").append(card);
  }
  $("empty").hidden = visible.length > 0;
  $("empty").querySelector("h3").textContent = docs.length
    ? "No documents found."
    : "A fresh start for your documents.";
  $("empty").querySelector("p").textContent = docs.length
    ? "Try another search, category, or filter."
    : "Choose a few photos to get started, or explore with fictional samples.";
  $("empty-samples").hidden = docs.length > 0;
  $("clear").disabled = busy || docs.length === 0;
  $("samples").disabled = busy || docs.some((d) => d.sample);
  document.querySelectorAll("[data-filter]").forEach((b) => {
    b.classList.toggle("active", b.dataset.filter === filter);
    b.setAttribute("aria-pressed", String(b.dataset.filter === filter));
  });
}
function loadSamples() {
  if (docs.some((d) => d.sample)) return;
  sampleData.forEach(([name, category, text, art, favorite], i) =>
    docs.push({
      id: crypto.randomUUID(),
      name,
      category,
      text,
      art,
      favorite,
      sample: true,
      review: false,
      notes: "",
      added: Date.now() - i,
    }),
  );
  category = categories[0];
  filter = "all";
  $("search").value = "";
  render();
  toast("Fictional sample library added. Your photos have not been accessed.");
}
function openDetail(id) {
  selected = id;
  const d = docs.find((d) => d.id === id);
  $("edit-name").value = d.name;
  $("edit-category").value = d.category;
  $("edit-notes").value = d.notes;
  $("edit-text").value = d.text;
  $("preview").replaceChildren();
  if (d.url) {
    const img = el("img");
    img.src = d.url;
    img.alt = d.name;
    $("preview").append(img);
  } else $("preview").append(sampleArt(d));
  $("detail").showModal();
}
async function getWorker() {
  if (worker) return worker;
  worker = await Tesseract.createWorker("eng", 1, {
    workerPath: new URL("vendor/worker.min.js", location.href).href,
    corePath: new URL("vendor/core/", location.href).href,
    langPath: new URL("vendor/lang/", location.href).href,
    cacheMethod: "none",
    logger: (m) => {
      if (m.status === "recognizing text")
        $("processing").textContent =
          `Reading on your device… ${Math.round(m.progress * 100)}%`;
    },
  });
  return worker;
}
async function readFile(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    if (img.naturalWidth * img.naturalHeight > 40000000)
      throw new Error("Image exceeds 40 megapixels. Resize it first.");
    const canvas = document.createElement("canvas");
    const scale = Math.min(
      1,
      2400 / Math.max(img.naturalWidth, img.naturalHeight),
    );
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const w = await getWorker();
    const { data } = await w.recognize(canvas);
    return {
      id: crypto.randomUUID(),
      name: file.name.replace(/\.[^.]+$/, ""),
      category: classify(data.text),
      text: data.text.trim(),
      notes: "",
      url,
      favorite: false,
      review: true,
      added: Date.now(),
    };
  } catch (e) {
    URL.revokeObjectURL(url);
    throw e;
  }
}
async function importFiles(files) {
  if (busy) return;
  const list = Array.from(files);
  if (!list.length) return;
  if (list.length > 30) {
    toast("Please choose up to 30 images at a time.");
    return;
  }
  busy = true;
  $("import").disabled = true;
  $("processing").hidden = false;
  render();
  let added = 0,
    failed = [];
  for (const file of list) {
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 20 * 1024 * 1024
    ) {
      failed.push(file.name + " (use JPG, PNG, or WebP under 20 MB)");
      continue;
    }
    $("processing").textContent =
      `Preparing ${file.name}… First use downloads the local OCR engine.`;
    try {
      docs.push(await readFile(file));
      added++;
      render();
    } catch (e) {
      console.error("Local OCR failed:", e.message);
      failed.push(file.name + " (could not read image)");
      if (worker) {
        await worker.terminate().catch(() => {});
        worker = null;
      }
    }
  }
  busy = false;
  $("import").disabled = false;
  $("file-input").value = "";
  category = categories[0];
  filter = "all";
  $("search").value = "";
  render();
  if (failed.length) {
    $("processing").textContent =
      `Added ${added} photo(s). Skipped: ${failed.join("; ")}. Try a smaller image or reload if the engine could not load.`;
  } else {
    $("processing").hidden = true;
    toast(
      `${added} photo${added === 1 ? "" : "s"} organized locally. Review suggested categories and text.`,
    );
  }
}
$("import").onclick = () => $("file-input").click();
$("file-input").onchange = (e) => importFiles(e.target.files);
$("samples").onclick = loadSamples;
$("empty-samples").onclick = loadSamples;
$("search").oninput = render;
$("sort").onchange = render;
document.querySelectorAll("[data-filter]").forEach(
  (b) =>
    (b.onclick = () => {
      filter = b.dataset.filter;
      render();
    }),
);
categories.slice(1).forEach((c) => {
  const o = el("option", "", c);
  o.value = c;
  $("edit-category").append(o);
});
$("edit-form").onsubmit = (e) => {
  e.preventDefault();
  const d = docs.find((d) => d.id === selected);
  if (!d) return;
  d.name = $("edit-name").value.trim() || "Untitled document";
  d.category = $("edit-category").value;
  d.notes = $("edit-notes").value;
  d.text = $("edit-text").value;
  d.review = false;
  $("detail").close();
  render();
  toast("Changes saved for this session.");
};
$("remove").onclick = () => {
  const d = docs.find((d) => d.id === selected);
  if (d?.url) URL.revokeObjectURL(d.url);
  docs = docs.filter((d) => d.id !== selected);
  $("detail").close();
  render();
  toast("Removed from this session. Your original photo is unchanged.");
};
$("clear").onclick = () => {
  if (
    busy ||
    !confirm(
      "Clear all documents from this session? Your original photos will not be affected.",
    )
  )
    return;
  docs.forEach((d) => {
    if (d.url) URL.revokeObjectURL(d.url);
  });
  docs = [];
  category = categories[0];
  filter = "all";
  $("search").value = "";
  render();
  toast("Session cleared. Original photos are unchanged.");
};
$("close-detail").onclick = () => $("detail").close();
$("privacy").onclick = () => $("privacy-dialog").showModal();
$("close-privacy").onclick = () => $("privacy-dialog").close();
const drop = $("drop-zone");
drop.ondragover = (e) => {
  e.preventDefault();
  drop.classList.add("dragover");
};
drop.ondragleave = () => drop.classList.remove("dragover");
drop.ondrop = (e) => {
  e.preventDefault();
  drop.classList.remove("dragover");
  importFiles(e.dataTransfer.files);
};
document.addEventListener("keydown", (e) => {
  if (
    e.key === "/" &&
    !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) &&
    !document.querySelector("dialog[open]")
  ) {
    e.preventDefault();
    $("search").focus();
  }
});
window.addEventListener("beforeunload", (e) => {
  if (docs.some((d) => !d.sample)) {
    e.preventDefault();
    e.returnValue = "";
  }
});
render();
