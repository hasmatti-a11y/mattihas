(() => {
  const $ = (id) => document.getElementById(id);
  const URGENCY = { emergency: ["Notfall", "danger"], urgent: ["dringend", "warn"], normal: ["normal", "warn"], low: ["niedrig", "grey"] };
  const STATUS = { new: "neu", triaged: "eingestuft", awaiting_tenant: "Rückfrage", awaiting_approval: "Freigabe offen", dispatched: "beauftragt", scheduled: "Termin steht", done: "erledigt", closed: "abgeschlossen", cancelled: "storniert", duplicate: "Duplikat" };
  const CHANNEL = { widget: "Widget", qr: "QR-Code", voicebot: "Voicebot", email_parser: "E-Mail-Parser", whatsapp: "WhatsApp", phone_manual: "Telefon manuell", staff: "intern" };
  const RESPONSIBILITY = { landlord: "Vermieter", tenant_small_maintenance: "Kleinunterhalt (Hinweis)", unclear: "unklar" };

  const state = { code: "", tickets: [], selected: null, timer: null, busy: false };

  function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v);
    }
    node.append(...children.filter((c) => c !== null && c !== undefined));
    return node;
  }
  const pill = (text, kind = "") => el("span", { class: `pill ${kind}`, text });

  async function api(action, extra = {}) {
    const response = await fetch(window.DEMO_API, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-demo-code": state.code },
      body: JSON.stringify({ action, ...extra }),
    });
    return { status: response.status, data: await response.json().catch(() => ({})) };
  }

  function time(iso) {
    return new Date(iso).toLocaleString("de-CH", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  }

  function urgencyOf(t) {
    return t.is_emergency ? "emergency" : t.triage_confirmed ? t.urgency : t.triage?.urgency ?? t.urgency;
  }

  function renderList() {
    const list = $("list");
    list.replaceChildren();
    if (state.tickets.length === 0) {
      list.append(el("p", { class: "card muted", text: "Noch keine Meldungen. Öffnen Sie die Mieter-Seite und erfassen Sie eine." }));
    }
    for (const t of state.tickets) {
      const u = urgencyOf(t);
      list.append(
        el("button", { class: "row", type: "button", "aria-pressed": String(t.id === state.selected), onclick: () => select(t.id) },
          el("span", { class: `stripe ${u}`, "aria-hidden": "true" }),
          el("span", { class: "row-main" },
            el("span", { class: "row-title", text: t.title || t.original_text.slice(0, 60) }),
            el("span", { class: "muted", text: [t.address, t.unit].filter(Boolean).join(" · ") }),
            el("span", { class: "pills" }, pill(URGENCY[u][0], URGENCY[u][1]), pill(CHANNEL[t.channel] ?? t.channel), pill(STATUS[t.status] ?? t.status, "grey"))),
          el("span", { class: "small muted", text: time(t.created_at) })),
      );
    }
  }

  function kv(label, value) {
    return el("div", { class: "kv" }, el("b", { text: label }), el("span", { text: value }));
  }

  function renderDetail() {
    const box = $("detail");
    box.replaceChildren();
    const t = state.tickets.find((x) => x.id === state.selected);
    box.hidden = !t;
    if (!t) return;
    const g = t.triage;
    const u = urgencyOf(t);

    box.append(
      el("div", { class: "stack", style: "gap:6px" },
        el("h1", { text: t.title || "Meldung ohne Titel" }),
        el("span", { class: "muted", text: [t.number, t.reporter_name, t.address, t.unit, t.room, `Eingang über ${CHANNEL[t.channel] ?? t.channel}, ${time(t.created_at)}`].filter(Boolean).join(" · ") }),
        el("span", { class: "pills" }, pill(URGENCY[u][0], URGENCY[u][1]), pill(STATUS[t.status] ?? t.status, "grey"))),
    );
    if (t.is_emergency) box.append(el("p", { class: "note danger", text: `Notfall (${t.emergency_type ?? "gemeldet"}). In der Demo wird kein Pikett alarmiert.` }));

    box.append(
      el("div", { class: "two" },
        el("div", { class: "stack", style: "gap:4px" }, el("span", { class: "label muted", text: "Deutsch, automatisch übersetzt" }),
          el("span", { class: "text", text: t.german_text ?? "Keine Übersetzung vorhanden." })),
        el("div", { class: "stack", style: "gap:4px" }, el("span", { class: "label muted", text: `Original${t.source_language ? ` (${t.source_language})` : ""}` }),
          el("span", { class: "text", text: t.original_text }))),
    );

    if (t.photos.length > 0) {
      box.append(el("div", { class: "photos" }, ...t.photos.map((p) => (p.url ? el("img", { src: p.url, alt: p.caption ?? "Foto", loading: "lazy" }) : el("span", { class: "pill grey", text: `${p.caption ?? "Foto"} nicht ladbar` })))));
    }

    if (g) {
      const cost = g.cost_estimate_max ? `CHF ${Math.round(g.cost_estimate_min ?? 0)} bis ${Math.round(g.cost_estimate_max)}` : "nicht abschätzbar";
      box.append(
        el("div", { class: "stack", style: "gap:0;padding:6px 16px;border-radius:12px;background:var(--ground)" },
          el("span", { class: "label muted", style: "padding:8px 0", text: t.triage_confirmed ? "Einstufung, von Ihnen bestätigt" : "KI-Einschätzung, von Ihnen zu bestätigen" }),
          kv("Kategorie", g.category ?? "–"),
          kv("Dringlichkeit", URGENCY[g.urgency]?.[0] ?? "–"),
          kv("Zuständigkeit", RESPONSIBILITY[g.responsibility] ?? "–"),
          kv("Kosten", cost),
          kv("Begründung", g.reasoning ?? "–"),
          g.self_help_tip ? kv("Tipp an Mieter", g.self_help_tip) : null,
          kv("Sicherheit", `${Math.round((g.confidence ?? 0) * 100)} %`)),
      );
    } else {
      box.append(el("p", { class: "note warn", text: "Für diese Meldung liegt keine KI-Einschätzung vor." }));
    }

    const actions = el("div", { class: "pills", style: "align-items:center" });
    if (t.status === "new" && g) actions.append(el("button", { class: "btn small", type: "button", onclick: () => act("confirm", t.id), text: "Einstufung bestätigen" }));
    if (t.status === "triaged") {
      actions.append(
        el("span", { text: `Vorgeschlagener Partner: ${t.suggested_contractor ?? "Hauswartung Muster"}` }),
        el("button", { class: "btn small", type: "button", onclick: () => act("dispatch", t.id), text: "Handwerker beauftragen" }));
    }
    if (actions.children.length > 0) box.append(actions);

    // Auftrag an den Handwerker: Stand, Termin, Abschluss und der Link zur Auftragsseite
    const w = t.work_order;
    if (w) {
      const WO = { sent: "wartet auf Antwort", scheduled: "Termin steht", done: "erledigt gemeldet", declined: "abgelehnt", cancelled: "storniert", accepted: "angenommen", draft: "Entwurf" };
      const order = el("div", { class: "stack", style: "gap:0;padding:6px 16px;border-radius:12px;border:1px solid var(--line)" },
        el("span", { class: "label muted", style: "padding:8px 0", text: "Auftrag an den Handwerker" }),
        kv("Partner", w.contractor),
        kv("Stand", WO[w.status] ?? w.status),
        kv("Kostendach", `CHF ${Math.round(w.cost_cap_chf)}`),
        w.scheduled_start ? kv("Termin", `${time(w.scheduled_start)} bis ${new Date(w.scheduled_end).toLocaleTimeString("de-CH", { hour: "2-digit", minute: "2-digit" })}`) : null,
        w.completion_note ? kv("Ausgeführt", w.completion_note) : null,
        w.invoiced_amount_chf != null ? kv("Betrag", `CHF ${Number(w.invoiced_amount_chf).toLocaleString("de-CH", Number.isInteger(Number(w.invoiced_amount_chf)) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`) : null);
      box.append(order);
      if (w.status === "sent" || w.status === "scheduled") {
        const link = new URL(`order.html?o=${w.token}`, location.href).href;
        box.append(el("div", { class: "note stack", style: "gap:6px" },
          el("span", { text: "Demo: Es wird nichts versendet. In echt erhält der Handwerker diesen Link per E-Mail oder WhatsApp." }),
          el("a", { href: link, target: "_blank", rel: "noopener", style: "font-weight:650;color:inherit;overflow-wrap:anywhere", text: "Auftragsseite des Handwerkers öffnen" })));
      }
      if (w.status === "declined") box.append(el("p", { class: "note warn", text: `${w.contractor} hat abgelehnt. Bitte den nächsten Partner beauftragen.` }));
    }
    if (t.pending_approval) box.append(el("p", { class: "note warn", text: `Freigabe nötig: ${t.pending_approval}.` }));
    if (t.status === "done") {
      box.append(el("div", { class: "pills" }, el("button", { class: "btn small", type: "button", onclick: () => act("close", t.id), text: t.pending_approval ? "Betrag freigeben und abschliessen" : "Meldung abschliessen" })));
    }
    box.append(el("p", { id: "act-error", class: "note danger", role: "alert", hidden: "" }));
  }

  function renderTiles(channels, aiConfigured) {
    $("ai-off").hidden = aiConfigured;
    $("k-total").textContent = String(Object.values(channels).reduce((a, b) => a + b, 0));
    $("k-new").textContent = String(state.tickets.filter((t) => t.status === "new").length);
    const box = $("k-channels");
    box.replaceChildren(...Object.entries(channels).map(([c, n]) => pill(`${CHANNEL[c] ?? c} ${n}`)));
    if (box.children.length === 0) box.append(el("span", { class: "muted", text: "noch keine" }));
  }

  function select(id) {
    state.selected = id;
    renderList();
    renderDetail();
  }

  async function refresh() {
    const { status, data } = await api("list");
    if (status === 401) return logout("Der Zugangscode stimmt nicht.");
    if (status === 503) return logout("Der Zugangscode ist in Supabase noch nicht hinterlegt (Secret DEMO_ACCESS_CODE).");
    if (status !== 200) return false;
    state.tickets = data.tickets;
    if (!state.tickets.some((t) => t.id === state.selected)) state.selected = state.tickets[0]?.id ?? null;
    renderTiles(data.channels, data.ai_configured);
    renderList();
    if (!state.busy) renderDetail();
    return true;
  }

  async function act(action, ticketId) {
    state.busy = true;
    const { status, data } = await api(action, { ticket_id: ticketId });
    state.busy = false;
    await refresh();
    if (status !== 200) {
      const box = $("act-error");
      box.textContent = `Das ging nicht (${data.error ?? status}). Die Meldung ist im Status «${STATUS[data.status] ?? "unbekannt"}».`;
      box.hidden = false;
    }
  }

  function logout(message) {
    clearInterval(state.timer);
    sessionStorage.removeItem("demo-code");
    state.code = "";
    $("app").hidden = true;
    $("gate").hidden = false;
    $("purge").hidden = true;
    $("logout").hidden = true;
    $("gate-error").textContent = message ?? "";
    $("gate-error").hidden = !message;
    return false;
  }

  async function login(code) {
    state.code = code;
    if (!(await refresh())) return;
    sessionStorage.setItem("demo-code", code);
    $("gate").hidden = true;
    $("app").hidden = false;
    $("purge").hidden = false;
    $("logout").hidden = false;
    state.timer = setInterval(refresh, 5000);
  }

  $("gate").addEventListener("submit", (e) => {
    e.preventDefault();
    $("gate-error").hidden = true;
    login($("code").value.trim()).catch(() => logout("Die Demo ist gerade nicht erreichbar."));
  });
  $("logout").addEventListener("click", () => logout());
  let armed = false;
  $("purge").addEventListener("click", async () => {
    if (!armed) {
      armed = true;
      $("purge").textContent = "Wirklich alle löschen?";
      setTimeout(() => { armed = false; $("purge").textContent = "Demo-Daten löschen"; }, 4000);
      return;
    }
    armed = false;
    $("purge").textContent = "Demo-Daten löschen";
    await api("purge");
    await refresh();
  });

  const saved = sessionStorage.getItem("demo-code");
  if (saved) login(saved).catch(() => logout());
})();
