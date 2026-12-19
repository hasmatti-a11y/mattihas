// QR-Aushang: erzeugt aus den Eingaben einen Aushang (A4) oder einen Kleberbogen (8 Stück).
// Alles läuft im Browser, ohne Netzwerk. Der QR-Code kommt aus qr.js (qrcode-generator, MIT).
(function () {
  "use strict";

  // Kurze Aufforderung pro Sprache. Bewusst einfach; nicht von Muttersprachlern geprüft.
  const LANGS = {
    de: { name: "Deutsch", tag: "de", line: "Schaden melden: QR-Code scannen" },
    fr: { name: "Français", tag: "fr", line: "Signaler un dégât : scanner le code QR" },
    it: { name: "Italiano", tag: "it", line: "Segnalare un danno: scansionare il codice QR" },
    en: { name: "English", tag: "en", line: "Report damage: scan the QR code" },
    pt: { name: "Português", tag: "pt", line: "Comunicar um dano: ler o código QR" },
    es: { name: "Español", tag: "es", line: "Comunicar un daño: escanear el código QR" },
    sq: { name: "Shqip", tag: "sq", line: "Njoftoni një dëm: skanoni kodin QR" },
    sr: { name: "Srpski / Hrvatski", tag: "sr-Latn", line: "Prijavite štetu: skenirajte QR kod" },
    tr: { name: "Türkçe", tag: "tr", line: "Hasar bildirin: QR kodunu tarayın" },
    ta: { name: "தமிழ்", tag: "ta", line: "சேதத்தைத் தெரிவிக்க: QR குறியீட்டை ஸ்கேன் செய்யவும்" },
    ar: { name: "العربية", tag: "ar", rtl: true, line: "للإبلاغ عن ضرر: امسح رمز QR" }
  };
  const ALL = Object.keys(LANGS);
  const DEFAULTS = { org: "Muster Immobilien AG", addr: "Musterweg 12, 8400 Winterthur" };
  const LEAD = "QR-Code scannen, in Ihrer Sprache schreiben oder sprechen, Foto dazu. Ohne App, ohne Login.";
  const EMERGENCY = "Bei Feuer oder Gasgeruch: Feuerwehr 118";

  const $ = (id) => document.getElementById(id);
  const form = $("form");
  const sheet = $("sheet");
  const stage = $("stage");
  const params = new URLSearchParams(location.search);
  // Standard für das Formular: der Ordner, aus dem diese Seite geladen wurde
  const defaultBase = new URL(".", location.href).href.split(/[?#]/)[0];

  // Kleiner Helfer zum Aufbau von Elementen (immer textContent, nie innerHTML)
  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs || {})) {
      if (value === null || value === undefined || value === false) continue;
      if (key === "class") node.className = value;
      else if (key === "text") node.textContent = value;
      else node.setAttribute(key, value);
    }
    for (const child of [].concat(children || [])) if (child) node.append(child);
    return node;
  }

  // QR-Code als SVG: ein Pfad aus waagrechten Läufen, 4 Module Ruhezone rundum
  function qrSvg(text, label) {
    const NS = "http://www.w3.org/2000/svg";
    const qr = qrcode(0, "M");
    qr.addData(text, "Byte");
    qr.make();
    const n = qr.getModuleCount();
    const quiet = 4;
    let d = "";
    for (let row = 0; row < n; row++) {
      for (let col = 0; col < n; col++) {
        if (!qr.isDark(row, col)) continue;
        let len = 1;
        while (col + len < n && qr.isDark(row, col + len)) len++;
        d += "M" + (col + quiet) + " " + (row + quiet) + "h" + len + "v1h-" + len + "z";
        col += len;
      }
    }
    const size = n + quiet * 2;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 " + size + " " + size);
    svg.setAttribute("shape-rendering", "crispEdges");
    if (label) { svg.setAttribute("role", "img"); svg.setAttribute("aria-label", label); }
    else svg.setAttribute("aria-hidden", "true");
    const bg = document.createElementNS(NS, "rect");
    bg.setAttribute("width", size); bg.setAttribute("height", size); bg.setAttribute("fill", "#fff");
    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", d); path.setAttribute("fill", "#000");
    svg.append(bg, path);
    return svg;
  }

  // Adresse des Formulars prüfen und Ziel-URL für den QR-Code bauen
  function formUrl(base, code, warnings) {
    let url = null;
    const raw = base.trim();
    if (raw) {
      for (const candidate of [raw, "https://" + raw]) {
        try {
          const parsed = new URL(candidate);
          if (!/\s/.test(raw) && /^https?:$/.test(parsed.protocol) && (parsed.hostname.includes(".") || parsed.hostname === "localhost")) { url = parsed; break; }
        } catch (error) { /* nächster Versuch */ }
      }
      if (!url) warnings.push("Die Adresse des Meldeformulars ist ungültig. Es wird die Standardadresse verwendet.");
    }
    if (!url) url = new URL(defaultBase);
    url.hash = "";
    url.search = "";
    const query = (code ? "p=" + encodeURIComponent(code) + "&" : "") + "c=qr";
    return url.href + "?" + query;
  }

  // WhatsApp-Nummer auf Ziffern bringen; 00… und Schweizer 0… werden umgerechnet
  function waNumber(input, warnings) {
    const raw = input.trim();
    if (!raw) return null;
    let digits = raw.replace(/\D/g, "");
    if (digits.startsWith("00")) digits = digits.slice(2);
    else if (digits.startsWith("0") && !raw.startsWith("+")) {
      digits = "41" + digits.slice(1);
      warnings.push("Die WhatsApp-Nummer wurde als Schweizer Nummer gelesen (+41). Bitte prüfen.");
    }
    if (digits.length < 8 || digits.length > 15) {
      warnings.push("Die WhatsApp-Nummer ist unvollständig und wird nicht gedruckt.");
      return null;
    }
    let shown = "+" + digits;
    const swiss = /^41(\d{2})(\d{3})(\d{2})(\d{2})$/.exec(digits);
    if (swiss) shown = "+41 " + swiss.slice(1).join(" ");
    return { digits, shown, link: "https://wa.me/" + digits };
  }

  // Lesbare Kurzform der Adresse unter dem Code (ohne https://)
  const readable = (url) => url.replace(/^https:\/\//, "");

  function selectedLangs() {
    return ALL.filter((code) => $("lang-" + code).checked);
  }

  function langLine(code, short) {
    const lang = LANGS[code];
    const text = short ? lang.line.split(":")[0].trim() : lang.line;
    return el(short ? "span" : "p", { lang: lang.tag, dir: lang.rtl ? "rtl" : "ltr", text });
  }

  function buildPoster(data) {
    const codes = el("div", { class: "p-codes" + (data.wa ? " with-wa" : "") }, [
      el("div", { class: "p-main" }, [
        qrSvg(data.url, "QR-Code zum Meldeformular"),
        el("p", { class: "url", text: readable(data.url) })
      ]),
      data.wa && el("div", { class: "p-wa" }, [
        el("p", { class: "t", text: "oder per WhatsApp:" }),
        el("p", { class: "n", text: data.wa.shown }),
        el("div", { class: "q" }, qrSvg(data.wa.link, "QR-Code zum WhatsApp-Chat"))
      ])
    ]);
    return el("div", { class: "sheet poster" }, [
      el("p", { class: "p-org", text: data.org }),
      el("div", {}, [
        el("h2", { class: "p-head", text: "Schaden melden" }),
        el("p", { class: "p-lead", text: LEAD })
      ]),
      codes,
      data.langs.length ? el("div", { class: "p-langs" + (data.langs.length < 4 ? " few" : "") }, data.langs.map((code) => langLine(code, false))) : null,
      el("p", { class: "p-em", text: EMERGENCY }),
      data.addr ? el("p", { class: "p-addr", text: data.addr }) : null
    ]);
  }

  function buildStickers(data) {
    // Die Überschrift ist deutsch, darum zeigt die Sprachzeile die ersten vier anderen Sprachen
    const others = data.langs.filter((code) => code !== "de").slice(0, 4);
    const stickers = [];
    for (let i = 0; i < 8; i++) {
      const langs = el("p", { class: "st-langs" });
      others.forEach((code, index) => {
        if (index) langs.append("\u00a0· "); // Trennpunkt bleibt am Zeilenende
        langs.append(langLine(code, true));
      });
      stickers.push(el("div", { class: "st", "aria-hidden": i ? "true" : null }, [
        el("div", { class: "st-top" }, [
          el("div", { class: "st-qr" }, qrSvg(data.url, i ? "" : "QR-Code zum Meldeformular")),
          el("div", { class: "st-txt" }, [
            el("p", { class: "st-org", text: data.org }),
            el("p", { class: "st-head", text: "Schaden melden" }),
            el("p", { class: "st-lead", text: "QR-Code scannen. Ohne App, ohne Login." }),
            data.wa && el("p", { class: "st-wa" }, ["oder per WhatsApp:", el("b", { text: data.wa.shown })])
          ])
        ]),
        el("div", {}, [
          others.length ? langs : null,
          el("p", { class: "url", text: readable(data.url) })
        ])
      ]));
    }
    return el("div", { class: "sheet stickers" }, stickers);
  }

  function render() {
    const warnings = [];
    const layout = form.elements.layout.value;
    const code = $("p").value.trim();
    const data = {
      org: $("org").value.trim(),
      addr: $("addr").value.trim(),
      url: formUrl($("base").value, code, warnings),
      wa: waNumber($("wa").value, warnings),
      langs: selectedLangs()
    };
    let content;
    try {
      content = layout === "kleber" ? buildStickers(data) : buildPoster(data);
    } catch (error) {
      // Tritt nur auf, wenn die Adresse für einen QR-Code zu lang ist
      warnings.push("Die Adresse ist zu lang für einen QR-Code. Bitte kürzen.");
      content = el("div", { class: "sheet" });
    }
    sheet.replaceChildren(content);
    $("pv-info").textContent = (layout === "kleber" ? "Kleberbogen A4, 8 Kleber zu 105 × 74 mm." : "Aushang A4 fürs Treppenhaus.") + " Der QR-Code führt zu: " + data.url;
    $("warn").hidden = !warnings.length;
    $("warn").textContent = warnings.join(" ");

    // Adresszeile mitführen, damit sich die Einstellung als Link weitergeben lässt
    const next = new URLSearchParams();
    if (data.org !== DEFAULTS.org) next.set("org", data.org);
    if (data.addr !== DEFAULTS.addr) next.set("addr", data.addr);
    if (code) next.set("p", code);
    if ($("wa").value.trim()) next.set("wa", $("wa").value.trim());
    if ($("base").value.trim() && $("base").value.trim() !== defaultBase) next.set("base", $("base").value.trim());
    if (data.langs.length !== ALL.length) next.set("langs", data.langs.join(","));
    if (layout === "kleber") next.set("layout", "kleber");
    const query = next.toString();
    try { history.replaceState(null, "", location.pathname + (query ? "?" + query : "")); } catch (error) { /* z. B. file:// */ }
  }

  // Vorschau auf die verfügbare Breite verkleinern (im Druck gilt die echte Grösse)
  function fit() {
    const full = stage.firstElementChild.offsetWidth;
    if (full) stage.style.setProperty("--s", Math.min(1, stage.clientWidth / full).toFixed(4));
  }

  // ---------- Start: Felder aus der Adresszeile füllen ----------
  $("org").value = params.has("org") ? params.get("org") : DEFAULTS.org;
  $("addr").value = params.has("addr") ? params.get("addr") : DEFAULTS.addr;
  $("p").value = params.get("p") || "";
  $("wa").value = params.get("wa") || "";
  $("base").value = params.get("base") || defaultBase;
  if (params.get("layout") === "kleber") form.elements.layout.value = "kleber";

  const wanted = params.has("langs")
    ? params.get("langs").split(",").map((code) => code.trim().toLowerCase().slice(0, 2)).filter((code) => LANGS[code])
    : ALL;
  for (const code of ALL) {
    const box = el("input", { type: "checkbox", id: "lang-" + code, value: code });
    box.checked = wanted.includes(code);
    $("langs").append(el("label", { class: "check" }, [box, el("span", { lang: LANGS[code].tag, text: LANGS[code].name })]));
  }

  form.addEventListener("input", render);
  form.addEventListener("change", render);
  form.addEventListener("submit", (event) => event.preventDefault());
  $("print").addEventListener("click", () => window.print());
  if ("ResizeObserver" in window) new ResizeObserver(fit).observe(stage);
  window.addEventListener("resize", fit);

  render();
  fit();
})();
