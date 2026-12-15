(() => {
  "use strict";
  const key = "midnight-language";
  const page = document.documentElement;
  const current = new URL(location.href);
  let preferred;
  try {
    preferred = localStorage.getItem(key);
  } catch {
    // The language links also work when storage is blocked.
  }
  const language = preferred || (/^pt(-|$)/i.test(navigator.language) ? "pt" : "en");
  const internal = document.referrer && new URL(document.referrer).origin === current.origin;

  // A direct English URL always opens in English. Keep internal navigation in its language.
  if (page.hasAttribute("data-error-page")) {
    if (current.pathname.startsWith("/en/") || language === "en") {
      page.lang = "en";
      document.title = "Page not found — Midnight Aerials";
    }
  } else if (page.lang === "pt-BR" && !internal && language === "en" &&
    current.searchParams.get("lang") !== "pt" && current.protocol !== "file:") {
    const alternate = document.querySelector('link[hreflang="en"]');
    location.replace(new URL(alternate.href).pathname + current.search + current.hash);
    return;
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest(".language-switch a");
    if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const choice = link.lang === "en" ? "en" : "pt";
    const destination = new URL(link.href);
    if (!page.hasAttribute("data-error-page")) {
      destination.search = location.search;
      destination.searchParams.delete("lang");
      destination.hash = location.hash;
    }
    try {
      localStorage.setItem(key, choice);
    } catch {
      if (choice === "pt") destination.searchParams.set("lang", "pt");
    }
    if (!link.hasAttribute("aria-current")) location.assign(destination.href);
  });
})();
