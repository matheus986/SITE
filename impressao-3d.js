(() => {
  "use strict";
  const english = document.documentElement.lang === "en";
  const copy = english ? {
    all: "All", preview: "Preview", example: "Example", project: "project",
    listing: "Digital file for 3D printing. Purchase and download it on Cults3D.",
    demo: "Sample only. No listing linked.",
    unavailable: "This model is not yet available for purchase.",
  } : {
    all: "Todos", preview: "Prévia", example: "Exemplo", project: "projeto",
    listing: "Arquivo digital para impressão 3D. A compra e o download são feitos no Cults3D.",
    demo: "Exemplo sem anúncio vinculado.",
    unavailable: "Modelo ainda indisponível para compra.",
  };
  const grid = document.querySelector(".project-grid");
  const examples = document.querySelector("#exemplos");
  const demo = !grid.children.length && examples !== null;
  if (demo) grid.append(examples.content.cloneNode(true));
  document.querySelector(".project-empty").hidden = grid.children.length > 0;
  if (!grid.children.length) return;

  const dialog = document.querySelector(".project-dialog");
  const buy = dialog.querySelector(".project-buy");
  const note = dialog.querySelector("#purchase-note");
  function showListing(link) {
    let url;
    try {
      if (link) url = new URL(link);
    } catch {
      // Um endereço incompleto mantém a compra desativada.
    }
    if (url && ["https://cults3d.com", "https://www.cults3d.com"].includes(url.origin)
      && url.pathname !== "/" && !url.username && !url.password) {
      buy.href = url.href;
      buy.removeAttribute("aria-disabled");
      note.textContent = copy.listing;
    } else {
      buy.removeAttribute("href");
      buy.setAttribute("aria-disabled", "true");
      note.textContent = demo ? copy.demo : copy.unavailable;
    }
  }
  const filters = document.querySelector(".project-filters");
  const counter = document.querySelector(".project-count");
  const projects = Array.from(grid.children, (article) => ({
    article,
    category: article.querySelector(".eyebrow").textContent.trim(),
  }));

  function filterBy(category) {
    let count = 0;
    for (const project of projects) {
      project.article.hidden = category !== "" && project.category !== category;
      if (!project.article.hidden) count++;
    }
    for (const button of filters.children) {
      const active = button.value === category;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    }
    const noun = demo ? copy.example.toLowerCase() : copy.project;
    counter.textContent = (demo ? copy.preview + " · " : "") + count + " " + noun + (count === 1 ? "" : "s");
  }

  const categories = new Set(projects.map((project) => project.category));
  for (const category of ["", ...categories]) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "portfolio-filter";
    button.value = category;
    button.textContent = category || copy.all;
    button.addEventListener("click", () => filterBy(category));
    filters.append(button);
  }
  filterBy("");
  document.querySelector(".project-toolbar").hidden = false;

  for (const { article, category } of projects) {
    article.querySelector("button").addEventListener("click", () => {
      const title = article.querySelector(".project-name").textContent.trim();
      const image = article.querySelector("img");
      const photo = dialog.querySelector(".project-photo");
      photo.src = image.src;
      photo.alt = image.alt;
      const price = article.querySelector(".project-price")?.textContent;
      dialog.querySelector(".eyebrow").textContent = [demo && copy.example, category, price].filter(Boolean).join(" · ");
      dialog.querySelector("h2").textContent = title;
      dialog.querySelector(".project-description").textContent = article.querySelector("p").textContent;
      showListing(article.dataset.cults);
      dialog.showModal();
      document.body.classList.add("dialog-open");
      dialog.scrollTop = 0;
    });
  }
  dialog.querySelector(".project-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => document.body.classList.remove("dialog-open"));
})();
