(() => {
  const $ = (id) => document.getElementById(id);

  // Spalten des Boards: welche Status sie zeigen
  const COLUMNS = [
    { key: "new", label: "Neu", statuses: ["new", "awaiting_tenant"] },
    { key: "triaged", label: "Eingestuft", statuses: ["triaged", "awaiting_approval"] },
    { key: "dispatched", label: "Beauftragt", statuses: ["dispatched"] },
    { key: "scheduled", label: "Termin steht", statuses: ["scheduled"] },
    { key: "done", label: "Erledigt", statuses: ["done"] },
    { key: "closed", label: "Abgeschlossen", statuses: ["closed", "cancelled", "duplicate"] },
  ];
  // Bahnen des Boards: nach Dringlichkeit
  const LANES = [
    { key: "emergency", label: "Notfall", color: "var(--danger)" },
    { key: "urgent", label: "Dringend", color: "var(--urgent)" },
    { key: "normal", label: "Normal", color: "var(--normal)" },
    { key: "low", label: "Niedrig", color: "var(--low)" },
  ];
  // Ziehen einer Karte: von Spalte nach Spalte löst diese Aktion aus
  const DROPS = { "new>triaged": "confirm", "triaged>dispatched": "dispatch", "done>closed": "close" };

  const STATUS = { new: "neu", triaged: "eingestuft", awaiting_tenant: "Rückfrage", awaiting_approval: "Freigabe offen", dispatched: "beauftragt", scheduled: "Termin steht", done: "erledigt", closed: "abgeschlossen", cancelled: "storniert", duplicate: "Duplikat" };
  const CHANNEL = { widget: "Widget", qr: "QR-Code", voicebot: "Voicebot", email_parser: "E-Mail", whatsapp: "WhatsApp", phone_manual: "Telefon", staff: "intern" };
  const DIGITAL = ["widget", "qr", "voicebot", "email_parser", "whatsapp"];
  const RESPONSIBILITY = { landlord: "Vermieter", tenant_small_maintenance: "Kleinunterhalt (Hinweis)", unclear: "unklar" };
  const CATEGORY_TRADE = {
    "Sanitär": "sanitaer", "Heizung": "heizung", "Elektro": "elektro", "Haushaltgeräte": "geraete", "Fenster, Türen, Storen": "schreiner",
    "Schlüssel und Schliessanlage": "schluessel", "Schädlinge": "schaedling", "Lift": "lift", "Feuchtigkeit und Gebäudehülle": "allgemein", "Allgemein": "allgemein",
  };
  const EVENTS = {
    emergency_alerted: "Pikett alarmiert", emergency_acknowledged: "Notfall übernommen", escalation_exhausted: "Pikett-Liste ohne Übernahme durchlaufen",
    ticket_created: "Meldung eingegangen", triage_proposed: "KI-Einschätzung erstellt", triage_confirmed: "Einstufung bestätigt", triage_set: "Einstufung festgelegt",
    emergency_escalated: "Notfall erkannt", work_order_sent: "Handwerker beauftragt", work_order_scheduled: "Termin vereinbart", work_order_declined: "Auftrag abgelehnt",
    work_order_done: "Arbeit erledigt gemeldet", ticket_closed: "Meldung abgeschlossen", note_added: "Notiz hinzugefügt",
    question_asked: "Rückfrage an den Mieter", tenant_replied: "Mieter hat geantwortet", ticket_cancelled: "Meldung storniert", photo_added: "Foto nachgereicht",
  };
  const WORK_ORDER = { sent: "wartet auf Antwort", scheduled: "Termin steht", done: "erledigt gemeldet", declined: "abgelehnt", cancelled: "storniert", accepted: "angenommen", draft: "Entwurf" };

  const state = {
    code: "", tickets: [], channels: {}, aiConfigured: true, snapshot: "",
    view: "board", query: "", channel: "", collapsed: new Set(), selected: null, editing: false, cancelling: false, lastFocus: null, timer: null, busy: false, drag: null,
  };
  try { state.view = localStorage.getItem("backoffice-ansicht") === "list" ? "list" : "board"; } catch { /* ohne Speicher: Board */ }

  // ------------------------------------------------------------ Hilfen
  function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? "" : v);
    }
    node.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
    return node;
  }
  const tag = (text, kind = "") => el("span", { class: `tag ${kind}`, text });
  const kv = (label, value) => el("div", { class: "kv" }, el("b", { text: label }), el("span", { text: value }));
  const chf = (n) => `CHF ${Number(n).toLocaleString("de-CH", Number.isInteger(Number(n)) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const dateTime = (iso) => new Date(iso).toLocaleString("de-CH", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

  function age(iso) {
    const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    if (min < 1) return "gerade eben";
    if (min < 60) return `vor ${min} Min.`;
    if (min < 60 * 24) return `vor ${Math.round(min / 60)} Std.`;
    return `vor ${Math.round(min / 1440)} Tg.`;
  }

  function urgencyOf(t) {
    if (t.is_emergency) return "emergency";
    return (t.triage_confirmed ? t.urgency : t.triage?.urgency ?? t.urgency) || "normal";
  }
  const columnOf = (t) => COLUMNS.find((c) => c.statuses.includes(t.status)) ?? COLUMNS[0];
  // Hat der Mieter auf eine Rückfrage geantwortet, ohne dass seither etwas geschah?
  const answered = (t) => (t.status === "new" || t.status === "triaged") && t.thread?.length > 0 && t.thread[t.thread.length - 1].direction === "in";
  // Braucht die Meldung jetzt eine Handlung der Verwaltung?
  const needsYou = (t) => t.status === "new" || t.status === "triaged" || t.status === "done" || Boolean(t.pending_approval);

  let toastTimer = null;
  function toast(message, bad = false) {
    const box = $("toast");
    box.textContent = message;
    box.className = bad ? "toast bad" : "toast";
    box.hidden = true;
    void box.offsetWidth; // Bewegung bei jeder neuen Meldung neu starten
    box.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { box.hidden = true; }, 4200);
  }

  async function api(action, extra = {}) {
    return window.Auth.call(window.DEMO_API, action, extra);
  }

  // ------------------------------------------------------------ Filter
  function visibleTickets() {
    const q = state.query.trim().toLowerCase();
    return state.tickets.filter((t) => {
      if (state.channel && t.channel !== state.channel) return false;
      if (!q) return true;
      return [t.title, t.number, t.unit, t.room, t.german_text, t.original_text, t.reporter_name, t.work_order?.contractor].some((v) => (v ?? "").toLowerCase().includes(q));
    });
  }

  function renderFilters() {
    const box = $("filters");
    const focused = document.activeElement?.dataset?.channel;
    box.replaceChildren();
    const total = Object.values(state.channels).reduce((a, b) => a + b, 0);
    const chip = (key, label, n) => el("button", { type: "button", class: "fchip", "data-channel": key, "aria-pressed": String(state.channel === key),
      onclick: () => { state.channel = key; renderFilters(); renderMain(); }, text: `${label} ${n}` });
    box.append(chip("", "Alle Kanäle", total));
    for (const [key, n] of Object.entries(state.channels)) box.append(chip(key, CHANNEL[key] ?? key, n));
    if (focused !== undefined) box.querySelector(`[data-channel="${focused}"]`)?.focus();
  }

  // ------------------------------------------------------------ Kennzahlen
  function renderKpis() {
    $("ai-off").hidden = state.aiConfigured;
    const total = Object.values(state.channels).reduce((a, b) => a + b, 0);
    const digital = DIGITAL.reduce((a, c) => a + (state.channels[c] ?? 0), 0);
    const share = total ? Math.round((digital / total) * 100) : 0;
    $("k-share").textContent = total ? `${share} %` : "–";
    $("k-share-bar").style.width = `${share}%`;
    $("k-share-sub").textContent = total ? `${digital} von ${total} Meldungen` : "noch keine Meldungen";
    const todo = state.tickets.filter(needsYou).length;
    $("k-todo").textContent = String(todo);
    const em = state.tickets.filter((t) => t.is_emergency && !["done", "closed", "cancelled", "duplicate"].includes(t.status)).length;
    $("k-em").textContent = String(em);
    $("k-em-tile").classList.toggle("attn", em > 0);
    $("k-out").textContent = String(state.tickets.filter((t) => t.status === "dispatched" || t.status === "scheduled").length);
  }

  // ------------------------------------------------------------ Karte
  function card(t) {
    const lane = LANES.find((l) => l.key === urgencyOf(t)) ?? LANES[2];
    const w = t.work_order;
    const sub = [t.unit, t.room].filter(Boolean).join(" · ") || t.address;
    let line = null;
    if (w && t.status === "scheduled" && w.scheduled_start) line = `${w.contractor} · ${dateTime(w.scheduled_start)}`;
    else if (w && ["dispatched", "done", "closed"].includes(t.status)) line = w.contractor;
    const button = el("button", {
      type: "button", class: "tk", "data-id": t.id, draggable: "true", style: `--lane:${lane.color}`, "aria-current": t.id === state.selected ? "true" : null,
      onclick: () => openDrawer(t.id, button),
      ondragstart: (e) => startDrag(e, t), ondragend: endDrag,
    },
      el("span", { class: "tk-title", text: t.title || t.original_text.slice(0, 70) }),
      el("span", { class: "sr", text: `${lane.label}, ${STATUS[t.status] ?? t.status}.` }),
      el("span", { class: "tk-sub", text: sub }),
      line ? el("span", { class: "tk-sub", text: line }) : null,
      el("span", { class: "tk-foot" },
        t.is_emergency ? tag("Notfall", "em") : null,
        t.status === "awaiting_tenant" ? tag("Rückfrage offen") : null,
        t.status === "cancelled" ? tag("storniert") : null,
        answered(t) ? tag("Antwort da", "todo") : null,
        needsYou(t) ? tag(t.pending_approval ? "Freigabe" : t.status === "new" ? "einstufen" : t.status === "triaged" ? "beauftragen" : "abschliessen", "todo") : null,
        tag(CHANNEL[t.channel] ?? t.channel),
        t.source_language && !/^de/i.test(t.source_language) ? tag(t.source_language.slice(0, 2).toUpperCase()) : null,
        t.photos.length ? tag(`${t.photos.length} Foto${t.photos.length > 1 ? "s" : ""}`) : null,
        el("span", { class: "age", text: age(t.created_at) })));
    return button;
  }

  // ------------------------------------------------------------ Board
  function renderBoard() {
    const board = $("board");
    const focusId = document.activeElement?.closest?.(".tk")?.dataset.id;
    const scroll = board.parentElement.scrollLeft;
    const tickets = visibleTickets();
    // Vorherige Lage der Karten merken, damit sie sichtbar an ihren neuen Platz wandern
    const before = new Map([...board.querySelectorAll(".tk")].map((c) => [c.dataset.id, c.getBoundingClientRect()]));
    board.replaceChildren();

    const counts = COLUMNS.map((c) => tickets.filter((t) => columnOf(t).key === c.key).length);
    board.append(el("div", { class: "cols colhead", role: "presentation" },
      COLUMNS.map((c, i) => el("div", {}, el("strong", { text: c.label }), el("span", { text: String(counts[i]) })))));

    if (tickets.length === 0) {
      board.append(el("p", { class: "empty", text: state.tickets.length ? "Keine Meldung passt zu Suche und Filter." : "Noch keine Meldungen. Öffnen Sie die Mieter-Seite und erfassen Sie eine, oder erfassen Sie einen Anruf." }));
    }
    for (const lane of LANES) {
      const inLane = tickets.filter((t) => urgencyOf(t) === lane.key);
      if (inLane.length === 0) continue;
      const open = !state.collapsed.has(lane.key);
      board.append(el("button", {
        type: "button", class: "lanehead", "aria-expanded": String(open), "data-lane": lane.key,
        onclick: () => { open ? state.collapsed.add(lane.key) : state.collapsed.delete(lane.key); renderBoard(); board.querySelector(`[data-lane="${lane.key}"]`)?.focus(); },
      },
        el("span", { class: "sw", style: `background:${lane.color}`, "aria-hidden": "true" }),
        el("span", { text: lane.label }), el("span", { class: "n", text: String(inLane.length) }),
        el("span", { class: "sr", text: open ? "Bahn einklappen" : "Bahn ausklappen" }),
        svg('<path d="M6 9l6 6 6-6"/>', 18)));
      if (!open) continue;
      board.append(el("div", { class: "cols lane", role: "group", "aria-label": `Bahn ${lane.label}` },
        COLUMNS.map((c) => el("div", {
          class: "cell", "data-col": c.key, role: "list", "aria-label": `${c.label}, ${lane.label}`,
          ondragover: (e) => overCell(e, c.key), ondragleave: (e) => e.currentTarget.classList.remove("over"), ondrop: (e) => dropOn(e, c.key),
        }, inLane.filter((t) => columnOf(t).key === c.key).map((t) => el("div", { role: "listitem" }, card(t)))))));
    }
    board.parentElement.scrollLeft = scroll;
    moveCards(board, before);
    if (focusId) board.querySelector(`.tk[data-id="${focusId}"]`)?.focus({ preventScroll: true });
  }

  // Karten gleiten von der alten an die neue Stelle; neue Karten erscheinen mit kurzem Aufploppen
  function moveCards(board, before) {
    if (before.size === 0 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const c of board.querySelectorAll(".tk")) {
      const old = before.get(c.dataset.id), now = c.getBoundingClientRect();
      if (!old) {
        c.animate([{ opacity: 0, transform: "scale(0.9)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(0.34, 1.4, 0.64, 1)" });
        continue;
      }
      const dx = old.left - now.left, dy = old.top - now.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
      const far = Math.abs(dx) > 40;
      c.animate([{ transform: `translate(${dx}px, ${dy}px)${far ? " scale(1.03)" : ""}`, boxShadow: far ? "0 12px 28px rgba(10,16,15,0.22)" : "none", zIndex: 3 }, { transform: "none", boxShadow: "none", zIndex: 3 }],
        { duration: far ? 560 : 360, easing: "cubic-bezier(0.32, 0.72, 0, 1)" });
    }
  }

  // Link weitergeben: WhatsApp öffnet sich mit vorbereitetem Text, der Empfänger wird dort gewählt
  function share(text, link, openLabel) {
    return el("div", { class: "share-row" },
      el("a", { class: "btn small wa", href: `https://wa.me/?text=${encodeURIComponent(text)}`, target: "_blank", rel: "noopener", text: "Per WhatsApp senden" }),
      el("button", { type: "button", class: "btn ghost small", onclick: async () => {
        try { await navigator.clipboard.writeText(link); toast("Link kopiert."); } catch { toast("Kopieren hat nicht geklappt. Bitte den Link von Hand kopieren.", true); }
      }, text: "Link kopieren" }),
      el("a", { class: "btn ghost small", href: link, target: "_blank", rel: "noopener", text: openLabel }));
  }

  function svg(paths, size = 20) {
    const wrap = document.createElement("span");
    wrap.innerHTML = `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
    return wrap.firstChild;
  }

  // Ziehen und Ablegen
  function startDrag(e, t) {
    state.drag = { id: t.id, from: columnOf(t).key };
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", t.id);
    e.currentTarget.classList.add("dragging");
    for (const cell of document.querySelectorAll(".cell")) {
      if (DROPS[`${state.drag.from}>${cell.dataset.col}`]) cell.classList.add("can");
    }
  }
  function endDrag(e) {
    e.currentTarget.classList.remove("dragging");
    for (const cell of document.querySelectorAll(".cell")) cell.classList.remove("can", "over");
    state.drag = null;
  }
  function overCell(e, col) {
    if (!state.drag) return;
    e.preventDefault();
    // Ablegen bleibt überall möglich, damit ein nicht erlaubter Schritt eine Erklärung statt Schweigen bekommt
    e.dataTransfer.dropEffect = "move";
    e.currentTarget.classList.toggle("over", Boolean(DROPS[`${state.drag.from}>${col}`]));
  }
  function dropOn(e, col) {
    e.preventDefault();
    const drag = state.drag;
    if (!drag || drag.from === col) return;
    const action = DROPS[`${drag.from}>${col}`];
    if (action) return act(action, drag.id);
    const target = COLUMNS.find((c) => c.key === col).label;
    toast(col === "scheduled" || col === "done" ? `«${target}» setzt der Handwerker über seine Auftragsseite.` : `Von hier geht es nicht direkt nach «${target}».`, true);
  }

  // ------------------------------------------------------------ Liste
  function renderList() {
    const body = $("rows");
    const focusId = document.activeElement?.closest?.("tr")?.dataset.id;
    body.replaceChildren();
    const tickets = visibleTickets();
    if (tickets.length === 0) body.append(el("tr", {}, el("td", { colspan: "7" }, el("span", { class: "muted", text: "Keine Meldungen." }))));
    for (const t of tickets) {
      const lane = LANES.find((l) => l.key === urgencyOf(t)) ?? LANES[2];
      const open = el("button", { type: "button", text: t.title || t.original_text.slice(0, 70), onclick: () => openDrawer(t.id, open) });
      body.append(el("tr", { "data-id": t.id, "aria-current": t.id === state.selected ? "true" : null },
        el("td", {}, el("span", { class: "num", text: t.number })),
        el("td", {}, open),
        el("td", {}, el("span", {}, tag(lane.label, t.is_emergency ? "em" : ""))),
        el("td", {}, el("span", {}, tag(STATUS[t.status] ?? t.status, needsYou(t) ? "todo" : ""))),
        el("td", {}, el("span", { text: CHANNEL[t.channel] ?? t.channel })),
        el("td", {}, el("span", { text: [t.unit, t.room].filter(Boolean).join(" · ") || "–" })),
        el("td", {}, el("span", { class: "num", text: age(t.created_at) }))));
    }
    if (focusId) body.querySelector(`tr[data-id="${focusId}"] button`)?.focus({ preventScroll: true });
  }

  function renderMain() {
    $("board-view").hidden = state.view !== "board";
    $("list-view").hidden = state.view !== "list";
    $("v-board").setAttribute("aria-pressed", String(state.view === "board"));
    $("v-list").setAttribute("aria-pressed", String(state.view === "list"));
    if (state.view === "board") renderBoard();
    else renderList();
  }

  // ------------------------------------------------------------ Detailansicht
  function openDrawer(id, opener) {
    state.selected = id;
    state.editing = false;
    state.cancelling = false;
    state.lastFocus = opener ?? document.activeElement;
    closing?.cancel();
    const wasOpen = !$("drawer").hidden;
    $("drawer").classList.remove("settled");
    renderDrawer();
    $("drawer").hidden = false;
    $("scrim").hidden = false;
    // Nach dem Einfahren keine Einblend-Bewegung mehr, sonst flackert jede Aktualisierung
    setTimeout(() => $("drawer").classList.add("settled"), wasOpen ? 0 : 700);
    $("d-title").focus({ preventScroll: true });
    renderMain();
  }

  // Detailansicht fährt hinaus, bevor sie verschwindet
  let closing = null;
  function hideDrawer() {
    const drawer = $("drawer"), scrim = $("scrim");
    if (drawer.hidden) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { drawer.hidden = true; scrim.hidden = true; return; }
    scrim.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: "ease", fill: "forwards" });
    closing = drawer.animate([{ transform: "none" }, { transform: "translateX(100%)" }], { duration: 300, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "forwards" });
    const mine = closing;
    const done = () => {
      for (const a of [...drawer.getAnimations(), ...scrim.getAnimations()]) a.cancel();
      if (closing === mine) { closing = null; if (!state.selected) { drawer.hidden = true; scrim.hidden = true; } }
    };
    mine.finished.then(done, done);
  }

  function closeDrawer() {
    const id = state.selected;
    state.selected = null;
    state.editing = false;
    state.cancelling = false;
    hideDrawer();
    renderMain();
    const back = document.querySelector(`.tk[data-id="${id}"], tr[data-id="${id}"] button`);
    (back ?? state.lastFocus)?.focus?.({ preventScroll: true });
  }

  function triageForm(t) {
    const g = t.triage ?? {};
    const select = (id, options, value) => el("select", { id, class: "input" }, options.map(([v, label]) => el("option", { value: v, selected: v === value }, label)));
    const form = el("form", { class: "form", novalidate: true, onsubmit: (e) => { e.preventDefault(); saveTriage(t.id); } },
      el("div", { class: "field full" }, el("label", { class: "label", for: "e-cat", text: "Kategorie" }),
        select("e-cat", Object.keys(CATEGORY_TRADE).map((c) => [c, c]), g.category ?? t.category ?? "Allgemein")),
      el("div", { class: "field" }, el("label", { class: "label", for: "e-urg", text: "Dringlichkeit" }),
        select("e-urg", [["urgent", "dringend"], ["normal", "normal"], ["low", "niedrig"]], ["urgent", "normal", "low"].includes(g.urgency) ? g.urgency : "normal")),
      el("div", { class: "field" }, el("label", { class: "label", for: "e-resp", text: "Zuständigkeit" }),
        select("e-resp", Object.entries(RESPONSIBILITY), g.responsibility ?? "landlord")),
      el("div", { class: "field" }, el("label", { class: "label", for: "e-min", text: "Kosten von (CHF)" }),
        el("input", { id: "e-min", class: "input", type: "text", inputmode: "numeric", autocomplete: "off", value: g.cost_estimate_min ?? "" })),
      el("div", { class: "field" }, el("label", { class: "label", for: "e-max", text: "Kosten bis (CHF)" }),
        el("input", { id: "e-max", class: "input", type: "text", inputmode: "numeric", autocomplete: "off", value: g.cost_estimate_max ?? "" })),
      el("label", { class: "check full" }, el("input", { type: "checkbox", id: "e-em", checked: t.is_emergency }), "Als Notfall führen"),
      el("p", { id: "e-error", class: "note danger full", role: "alert", hidden: true }),
      el("div", { class: "full", style: "display:flex;gap:8px;justify-content:flex-end" },
        el("button", { type: "button", class: "btn ghost small", onclick: () => { state.editing = false; renderDrawer(); }, text: "Abbrechen" }),
        el("button", { type: "submit", class: "btn small", text: "Einstufung speichern" })));
    return form;
  }

  function renderDrawer() {
    const t = state.tickets.find((x) => x.id === state.selected);
    if (!t) return closeDrawer();
    const g = t.triage;
    const lane = LANES.find((l) => l.key === urgencyOf(t)) ?? LANES[2];
    const col = columnOf(t);
    const w = t.work_order;
    const editable = t.status === "new" || t.status === "triaged";

    $("d-meta").textContent = [t.number, t.address, t.unit, t.room].filter(Boolean).join(" · ");
    $("d-title").textContent = t.title || "Meldung ohne Titel";
    $("d-tags").replaceChildren(tag(lane.label, t.is_emergency ? "em" : ""), tag(STATUS[t.status] ?? t.status), tag(CHANNEL[t.channel] ?? t.channel),
      ...(t.reporter_name ? [tag(t.reporter_name)] : []), el("span", { class: "age", text: `Eingang ${dateTime(t.created_at)}` }));

    const body = $("d-body");
    const scrollTop = body.scrollTop;
    const draft = $("n-body")?.value ?? "";
    const askDraft = $("q-body")?.value ?? "";
    body.replaceChildren();

    body.append(el("div", { class: "flow", role: "img", "aria-label": `Stand: ${col.label}` },
      COLUMNS.map((c, i) => el("span", { class: i <= COLUMNS.indexOf(col) ? "on" : "", text: c.label }))));
    if (t.is_emergency) {
      // Stand der Alarmierung aus dem Verlauf: übernommen, alarmiert oder niemand hinterlegt
      const last = (type) => [...t.events].reverse().find((e) => e.type === type);
      const taken = last("emergency_acknowledged"), alerted = last("emergency_alerted"), nobody = last("escalation_exhausted");
      const alarm = taken ? `${taken.reason}.` : nobody ? "Niemand auf der Pikett-Liste hat übernommen. Bitte selbst handeln."
        : alerted ? `${alerted.reason}, noch nicht übernommen.` : "Keine Pikett-Liste hinterlegt: Es wird niemand alarmiert.";
      body.append(el("p", { class: taken ? "note ok" : "note danger", text: `Notfall${t.emergency_type && t.emergency_type !== "gemeldet" ? ` (${t.emergency_type})` : ""}. ${alarm}` }));
    }
    if (t.pending_approval) body.append(el("p", { class: "note warn", text: `Freigabe nötig: ${t.pending_approval}.` }));

    const sameText = (t.german_text ?? "").trim() === t.original_text.trim();
    body.append(el("section", { class: "sec" }, el("h3", { text: "Meldung" }),
      t.german_text && !sameText
        ? el("div", { class: "two" },
            el("div", { class: "stack", style: "gap:4px" }, el("span", { class: "label muted", text: "Deutsch, automatisch übersetzt" }), el("span", { class: "text", text: t.german_text })),
            el("div", { class: "stack", style: "gap:4px" }, el("span", { class: "label muted", text: `Original${t.source_language ? ` (${t.source_language})` : ""}` }), el("span", { class: "text", text: t.original_text })))
        : el("span", { class: "text", text: t.german_text ?? t.original_text }),
      t.photos.length ? el("div", { class: "photos" }, t.photos.map((p) => p.url
        ? el("a", { href: p.url, target: "_blank", rel: "noopener", "aria-label": `${p.caption ?? "Foto"} in neuem Tab öffnen` }, el("img", { src: p.url, alt: p.caption ?? "Foto", loading: "lazy" }))
        : tag(`${p.caption ?? "Foto"} nicht ladbar`))) : null));

    // Einstufung
    const head = el("h3", {}, t.triage_confirmed ? "Einstufung, bestätigt" : g ? "KI-Einschätzung, zu bestätigen" : "Einstufung",
      editable && !state.editing ? el("button", { type: "button", class: "btn link", style: "min-height:32px;font-size:13px", onclick: () => { state.editing = true; renderDrawer(); $("e-cat")?.focus(); }, text: g ? "Anpassen" : "Selbst einstufen" }) : null);
    const triage = el("section", { class: "sec" }, head);
    if (state.editing && editable) triage.append(triageForm(t));
    else if (g) {
      const cost = g.cost_estimate_max ? `${chf(g.cost_estimate_min ?? 0)} bis ${chf(g.cost_estimate_max)}` : "nicht abschätzbar";
      triage.append(el("div", { class: "box" },
        kv("Kategorie", g.category ?? "–"),
        kv("Dringlichkeit", t.is_emergency ? "Notfall" : LANES.find((l) => l.key === g.urgency)?.label ?? "–"),
        kv("Zuständigkeit", RESPONSIBILITY[g.responsibility] ?? "–"),
        kv("Kosten", cost),
        g.reasoning ? kv("Begründung", g.reasoning) : null,
        g.self_help_tip ? kv("Tipp an Mieter", g.self_help_tip) : null,
        g.agent_label === "intake-triage" ? kv("Sicherheit der KI", `${Math.round((g.confidence ?? 0) * 100)} %`) : null));
    } else triage.append(el("p", { class: "note warn", text: "Für diese Meldung liegt keine KI-Einschätzung vor. Bitte selbst einstufen." }));
    body.append(triage);

    // Auftrag
    if (w) {
      const order = el("section", { class: "sec" }, el("h3", { text: "Auftrag an den Handwerker" }),
        el("div", { class: "box" },
          kv("Partner", w.contractor), kv("Stand", WORK_ORDER[w.status] ?? w.status), kv("Kostendach", chf(w.cost_cap_chf)),
          w.scheduled_start ? kv("Termin", `${dateTime(w.scheduled_start)} bis ${new Date(w.scheduled_end).toLocaleTimeString("de-CH", { hour: "2-digit", minute: "2-digit" })}`) : null,
          w.completion_note ? kv("Ausgeführt", w.completion_note) : null,
          w.invoiced_amount_chf != null ? kv("Betrag", chf(w.invoiced_amount_chf)) : null));
      if (w.status === "sent" || w.status === "scheduled") {
        const orderLink = new URL(`order.html?o=${w.token}`, location.href).href;
        const orderText = `${t.is_emergency ? "NOTFALL: " : ""}Neuer Auftrag ${t.number} von Muster Immobilien AG: ${t.title ?? "Schadensmeldung"}. ${[t.address, t.unit].filter(Boolean).join(", ")}. Details ansehen und Termin wählen: ${orderLink}`;
        order.append(el("div", { class: "note stack", style: "gap:8px" },
          el("span", { text: "Die Demo versendet nichts automatisch. Schicken Sie den Auftragslink selbst, zum Beispiel per WhatsApp." }),
          share(orderText, orderLink, "Auftragsseite öffnen")));
      }
      if (w.status === "declined") order.append(el("p", { class: "note warn", text: `${w.contractor} hat abgelehnt. Bitte den nächsten Partner beauftragen.` }));
      body.append(order);
    }

    // Gespräch mit dem Mieter: Rückfragen und Antworten
    const canAsk = t.status === "new" || t.status === "triaged";
    if (t.thread.length > 0 || canAsk) {
      const foreign = t.source_language && !/^de/i.test(t.source_language);
      const statusLink = new URL(`index.html?t=${t.public_token}`, location.href).href;
      body.append(el("section", { class: "sec" }, el("h3", { text: "Rückfragen an den Mieter" }),
        t.thread.map((m) => el("div", { class: m.direction === "out" ? "msg out" : "msg in" },
          el("small", { text: `${m.direction === "out" ? "Verwaltung" : "Mieter"} · ${dateTime(m.created_at)}` }),
          el("span", { class: "text", style: "font-size:14px", text: m.german ?? m.original }),
          m.german && m.original && m.german.trim() !== m.original.trim()
            ? el("span", { class: "muted", style: "font-size:13px", text: `${m.direction === "out" ? "Gesendet als" : "Original"}${m.language ? ` (${m.language})` : ""}: ${m.original}` }) : null,
          m.direction === "in" && !m.german ? el("span", { class: "muted", style: "font-size:13px", text: "Keine Übersetzung verfügbar." }) : null)),
        t.status === "awaiting_tenant" ? el("div", { class: "note stack", style: "gap:6px" },
          el("span", { text: t.channel === "whatsapp"
            ? "Wartet auf die Antwort des Mieters. Die Frage ging per WhatsApp an ihn, sofern WhatsApp eingerichtet ist; er kann dort oder auf seiner Statusseite antworten."
            : "Wartet auf die Antwort des Mieters. Die Demo versendet nichts automatisch; der Mieter sieht die Frage auf seiner Statusseite." }),
          share(`Muster Immobilien AG: Wir haben eine Rückfrage zu Ihrer Meldung ${t.number}. Bitte antworten Sie hier: ${statusLink}`, statusLink, "Statusseite öffnen")) : null,
        canAsk ? el("form", { class: "stack", style: "gap:8px", novalidate: true, onsubmit: (e) => { e.preventDefault(); sendQuestion(t); } },
          el("label", { class: "sr", for: "q-body", text: "Neue Rückfrage an den Mieter, auf Deutsch" }),
          el("textarea", { id: "q-body", class: "input", maxlength: "1000", placeholder: foreign ? `Frage auf Deutsch schreiben. Sie wird für den Mieter übersetzt (${t.source_language}).` : "Frage an den Mieter", style: "min-height:64px;font-size:14px" }),
          el("button", { type: "submit", class: "btn ghost small", style: "align-self:flex-start", id: "q-send", text: "Rückfrage senden" })) : null));
      if (askDraft && $("q-body")) $("q-body").value = askDraft;
    }

    // Notizen
    body.append(el("section", { class: "sec" }, el("h3", { text: "Interne Notizen" }),
      t.notes.map((n) => el("div", { class: "noteitem" }, el("span", { class: "text", style: "font-size:14px", text: n.body }), el("small", { text: `${n.author ?? ""} · ${dateTime(n.created_at)}` }))),
      el("form", { class: "stack", style: "gap:8px", novalidate: true, onsubmit: (e) => { e.preventDefault(); saveNote(t.id); } },
        el("label", { class: "sr", for: "n-body", text: "Neue interne Notiz" }),
        el("textarea", { id: "n-body", class: "input", maxlength: "2000", placeholder: "Notiz für das Team, nicht sichtbar für Mieter und Handwerker", style: "min-height:64px;font-size:14px" }),
        el("button", { type: "submit", class: "btn ghost small", style: "align-self:flex-start", text: "Notiz speichern" }))));
    if (draft) $("n-body").value = draft;

    // Verlauf
    body.append(el("section", { class: "sec" }, el("h3", { text: "Verlauf" }),
      el("div", { class: "tl" }, t.events.map((e) => el("div", { class: e.actor_type === "agent" ? "agent" : "" },
        el("span", { text: EVENTS[e.type] ?? e.type }),
        el("small", { text: [e.actor, dateTime(e.created_at), e.type === "triage_set" || e.type === "work_order_sent" ? e.reason : null].filter(Boolean).join(" · ") }))))));
    body.scrollTop = scrollTop;

    // Aktionen am Fuss
    const foot = $("d-foot");
    foot.replaceChildren();
    if (t.status === "new" && g && !state.editing) foot.append(el("button", { type: "button", class: "btn small", onclick: () => act("confirm", t.id), text: "Einstufung bestätigen" }));
    if (t.status === "triaged") {
      foot.append(el("button", { type: "button", class: "btn small", onclick: () => act("dispatch", t.id), text: "Handwerker beauftragen" }),
        el("span", { class: "muted", text: `Vorschlag: ${t.suggested_contractor ?? "Hauswartung Muster"}` }));
    }
    if (t.status === "done") foot.append(el("button", { type: "button", class: "btn small", onclick: () => act("close", t.id), text: t.pending_approval ? "Betrag freigeben und abschliessen" : "Meldung abschliessen" }));
    if (t.status === "dispatched") foot.append(el("span", { class: "muted", text: "Wartet auf die Antwort des Handwerkers." }));
    if (t.status === "scheduled") foot.append(el("span", { class: "muted", text: "Termin steht. Der Handwerker meldet den Abschluss." }));
    if (t.status === "closed") foot.append(el("span", { class: "muted", text: "Diese Meldung ist abgeschlossen." }));
    if (t.status === "awaiting_tenant") foot.append(el("span", { class: "muted", text: "Wartet auf die Antwort des Mieters." }));
    if (t.status === "cancelled") {
      const why = [...t.events].reverse().find((e) => e.type === "ticket_cancelled")?.reason;
      foot.append(el("span", { class: "muted", text: `Storniert${why ? `: ${why}` : "."}` }));
    }
    if (["new", "triaged", "awaiting_tenant", "dispatched", "scheduled"].includes(t.status)) {
      if (state.cancelling) {
        foot.append(el("form", { class: "stack", style: "gap:8px;flex:1 1 100%", novalidate: true, onsubmit: (e) => { e.preventDefault(); confirmCancel(t.id); } },
          el("label", { class: "label", for: "c-reason", text: "Grund für die Stornierung" }),
          el("input", { id: "c-reason", class: "input", type: "text", maxlength: "500", autocomplete: "off", placeholder: "z. B. Mieter hat es selbst behoben" }),
          t.work_order && ["sent", "scheduled"].includes(t.work_order.status) ? el("span", { class: "small muted", text: `Der Auftrag an ${t.work_order.contractor} wird mit storniert.` }) : null,
          el("p", { id: "c-error", class: "note danger", role: "alert", hidden: true }),
          el("div", { style: "display:flex;gap:8px;justify-content:flex-end" },
            el("button", { type: "button", class: "btn ghost small", onclick: () => { state.cancelling = false; renderDrawer(); }, text: "Doch nicht" }),
            el("button", { type: "submit", class: "btn danger small", text: "Meldung stornieren" }))));
      } else {
        foot.append(el("button", { type: "button", class: "btn ghost small", style: "margin-left:auto", onclick: () => { state.cancelling = true; renderDrawer(); $("c-reason")?.focus(); }, text: "Stornieren" }));
      }
    }
    foot.hidden = foot.children.length === 0;
  }

  // ------------------------------------------------------------ Aktionen
  const DONE = { confirm: "Einstufung bestätigt.", dispatch: "Handwerker beauftragt.", close: "Meldung abgeschlossen.", triage: "Einstufung gespeichert.", note: "Notiz gespeichert.", cancel: "Meldung storniert.", ask: "Rückfrage gesendet." };

  async function act(action, ticketId, extra = {}) {
    if (state.busy) return false;
    state.busy = true;
    const { status, data } = await api(action, { ticket_id: ticketId, ...extra }).catch(() => ({ status: 0, data: {} }));
    state.busy = false;
    if (status === 200) {
      if (action === "ask" && data.whatsapp_sent === false) toast("Rückfrage gespeichert, aber WhatsApp hat sie nicht angenommen. Der Mieter sieht sie auf seiner Statusseite.", true);
      else if (action === "ask" && data.whatsapp_sent) toast("Rückfrage per WhatsApp gesendet.");
      else if (action === "ask" && data.translation_missing) toast("Rückfrage gesendet, aber ohne Übersetzung: Der Mieter sieht sie auf Deutsch.", true);
      else toast(action === "dispatch" && data.contractor ? `${data.contractor} beauftragt, Kostendach ${chf(data.cost_cap_chf)}.` : DONE[action]);
    } else {
      toast(data.error === "wrong_status" ? `Das geht im Status «${STATUS[data.status] ?? data.status}» nicht mehr.`
        : data.error === "no_triage" ? "Ohne Einstufung geht das nicht. Bitte zuerst einstufen."
        : data.error === "no_contractor" ? "Für dieses Gewerk ist kein Partner hinterlegt."
        : data.error === "input_invalid" ? "Bitte prüfen Sie die Eingaben."
        : "Das hat nicht geklappt. Bitte nochmals versuchen.", true);
    }
    await refresh(true);
    return status === 200;
  }

  async function saveTriage(id) {
    const num = (v) => v.trim().replace(/['’\s]/g, "").replace(",", ".");
    const min = num($("e-min").value), max = num($("e-max").value);
    if ((min && !Number.isFinite(Number(min))) || (max && !Number.isFinite(Number(max))) || (min && max && Number(min) > Number(max))) {
      $("e-error").textContent = "Bitte die Kosten als Zahlen eingeben, «von» nicht grösser als «bis».";
      $("e-error").hidden = false;
      return;
    }
    const category = $("e-cat").value;
    const ok = await act("triage", id, { values: {
      category, trade: CATEGORY_TRADE[category], urgency: $("e-urg").value, responsibility: $("e-resp").value,
      cost_estimate_min: min, cost_estimate_max: max, is_emergency: $("e-em").checked,
    } });
    if (ok) { state.editing = false; renderDrawer(); $("d-title").focus({ preventScroll: true }); }
  }

  async function sendQuestion(t) {
    const field = $("q-body");
    if (field.value.trim().length < 3) return field.focus();
    const text = field.value;
    field.value = "";
    $("q-send").disabled = true;
    $("q-send").textContent = "Wird übersetzt und gesendet …";
    if (!(await act("ask", t.id, { text, language: t.source_language ?? "" })) && $("q-body")) $("q-body").value = text;
  }

  async function confirmCancel(id) {
    const reason = $("c-reason").value.trim();
    if (reason.length < 3) {
      $("c-error").textContent = "Bitte geben Sie kurz den Grund an.";
      $("c-error").hidden = false;
      return $("c-reason").focus();
    }
    state.cancelling = false;
    if (await act("cancel", id, { reason })) $("d-title").focus({ preventScroll: true });
  }

  async function saveNote(id) {
    const field = $("n-body");
    if (field.value.trim().length < 2) return field.focus();
    const body = field.value;
    field.value = "";
    if (!(await act("note", id, { body }))) $("n-body").value = body;
  }

  // ------------------------------------------------------------ Laden
  async function refresh(force = false) {
    const { status, data } = await api("list").catch(() => ({ status: 0, data: {} }));
    if (status === 401) return logout(window.Auth.personal ? "Dieses Login hat keinen Zugriff auf das Backoffice." : "Der Zugangscode stimmt nicht.");
    if (status === 503) return logout("Der Zugangscode ist in Supabase noch nicht hinterlegt (Secret DEMO_ACCESS_CODE).");
    if (status !== 200) return false;
    // Foto-Adressen wechseln bei jedem Abruf; für den Vergleich zählen sie nicht
    const snapshot = JSON.stringify(data, (k, v) => (k === "url" ? undefined : v));
    if (!force && snapshot === state.snapshot) return true;
    const before = state.tickets.find((t) => t.id === state.selected);
    state.snapshot = snapshot;
    state.tickets = data.tickets;
    state.channels = data.channels;
    state.aiConfigured = data.ai_configured;
    renderKpis();
    renderFilters();
    if (!state.drag) renderMain();
    if (state.selected) {
      const now = state.tickets.find((t) => t.id === state.selected);
      const strip = (t) => JSON.stringify(t, (k, v) => (k === "url" ? undefined : v));
      // Während des Bearbeitens bleibt das Formular stehen; sonst nur neu zeichnen, wenn sich die Meldung geändert hat
      if (!now) closeDrawer();
      else if (!state.editing && (force || !before || strip(before) !== strip(now))) renderDrawer();
    }
    return true;
  }

  function logout(message) {
    clearInterval(state.timer);
    window.Auth.signOut();
    state.snapshot = "";
    state.selected = null;
    $("drawer").hidden = true;
    $("scrim").hidden = true;
    $("app").hidden = true;
    $("tools").hidden = true;
    $("gate").hidden = false;
    $("gate-error").textContent = message ?? "";
    $("gate-error").hidden = !message;
    return false;
  }

  // Mit E-Mail: persönliches Login. Ohne: Zugangscode der Demo. Ohne Angaben: gespeicherte Anmeldung dieses Tabs.
  async function login(secret, email) {
    if (email) {
      if (!(await window.Auth.signIn(email, secret))) return logout("E-Mail oder Passwort stimmen nicht.");
    } else if (secret) window.Auth.useCode(secret);
    if (!(await refresh(true))) {
      if ($("gate-error").hidden) logout("Die Demo ist gerade nicht erreichbar.");
      return;
    }
    $("gate").hidden = true;
    $("app").hidden = false;
    $("tools").hidden = false;
    clearInterval(state.timer);
    state.timer = setInterval(() => refresh(), 5000);
  }

  // ------------------------------------------------------------ Ereignisse
  $("gate").addEventListener("submit", (e) => {
    e.preventDefault();
    $("gate-error").hidden = true;
    login($("code").value.trim(), $("email").value.trim());
  });
  $("logout").addEventListener("click", () => { logout(); $("code").value = ""; $("code").focus(); });
  for (const view of ["board", "list"]) {
    $(`v-${view}`).addEventListener("click", () => {
      state.view = view;
      try { localStorage.setItem("backoffice-ansicht", view); } catch { /* nichts zu tun */ }
      renderMain();
    });
  }
  $("q").addEventListener("input", (e) => { state.query = e.target.value; renderMain(); });
  $("d-close").addEventListener("click", closeDrawer);
  $("scrim").addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.selected && !$("capture-dialog").open) {
      if (state.editing || state.cancelling) { state.editing = false; state.cancelling = false; renderDrawer(); $("d-title").focus({ preventScroll: true }); }
      else closeDrawer();
    }
  });

  let purgeArmed = false;
  $("purge").addEventListener("click", async () => {
    if (!purgeArmed) {
      purgeArmed = true;
      $("purge").textContent = "Wirklich alle löschen?";
      setTimeout(() => { purgeArmed = false; $("purge").textContent = "Demo-Daten löschen"; }, 4000);
      return;
    }
    purgeArmed = false;
    $("purge").textContent = "Demo-Daten löschen";
    const { status, data } = await api("purge");
    toast(status === 200 ? `${data.deleted} Meldungen gelöscht.` : "Löschen hat nicht geklappt.", status !== 200);
    await refresh(true);
  });

  // Anruf erfassen
  const dialog = $("capture-dialog");
  $("capture").addEventListener("click", () => { $("cap-error").hidden = true; dialog.showModal(); $("cap-text").focus(); });
  $("cap-cancel").addEventListener("click", () => dialog.close());
  $("capture-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = $("cap-text").value.trim();
    if (text.length < 3) {
      $("cap-error").textContent = "Bitte beschreiben Sie kurz, was der Mieter meldet.";
      $("cap-error").hidden = false;
      return $("cap-text").focus();
    }
    $("cap-send").disabled = true;
    $("cap-send").textContent = "Wird angelegt …";
    const { status, data } = await api("capture", { text, unit_label: $("cap-unit").value || null, room: $("cap-room").value.trim(), reporter_name: $("cap-name").value.trim() || null, emergency_hint: $("cap-em").checked })
      .catch(() => ({ status: 0, data: {} }));
    $("cap-send").disabled = false;
    $("cap-send").textContent = "Meldung anlegen";
    if (status !== 200) {
      $("cap-error").textContent = status === 429 ? "Die Demo hat ihr Stundenlimit erreicht. Bitte später nochmals versuchen." : "Anlegen hat nicht geklappt. Bitte nochmals versuchen.";
      $("cap-error").hidden = false;
      return;
    }
    $("capture-form").reset();
    dialog.close();
    toast(`Meldung ${data.number} angelegt.`);
    await refresh(true);
  });

  if (window.Auth.active) login();
})();
