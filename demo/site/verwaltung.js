(() => {
  const $ = (id) => document.getElementById(id);
  const TABS = [["stats", "Auswertung"], ["properties", "Liegenschaften"], ["contractors", "Handwerker"], ["oncall", "Pikett"], ["team", "Team"], ["outbox", "Benachrichtigungen"], ["settings", "Einstellungen"]];
  const TRADE = { sanitaer: "Sanitär", heizung: "Heizung", elektro: "Elektro", geraete: "Haushaltgeräte", schreiner: "Schreiner, Fenster, Storen", schluessel: "Schlüssel", schaedling: "Schädlinge", lift: "Lift", allgemein: "Allgemein, Hauswartung" };
  const CHANNEL = { widget: "Webseite", qr: "QR-Code", whatsapp: "WhatsApp", phone_manual: "Telefon", voicebot: "Voicebot", email_parser: "E-Mail", staff: "intern" };
  const LANG = { de: "Deutsch", en: "Englisch", fr: "Französisch", it: "Italienisch", pt: "Portugiesisch", es: "Spanisch", sq: "Albanisch", sr: "Serbisch", hr: "Kroatisch", bs: "Bosnisch", tr: "Türkisch", ta: "Tamil", ar: "Arabisch", uk: "Ukrainisch", ru: "Russisch", pl: "Polnisch", ti: "Tigrinya", fa: "Persisch", "?": "unbekannt" };
  const KIND = { work_order: "Auftrag an Handwerker", status_update: "Statusmeldung an Mieter", question: "Rückfrage an Mieter", emergency_alert: "Notfall-Alarm an Pikett" };
  const ROLE = { admin: "Administration", manager: "Bewirtschaftung", caretaker: "Hauswartung" };
  const ERRORS = {
    duplicate: "Diesen Eintrag gibt es schon.", in_use: "Das wird noch von Meldungen verwendet und kann nicht gelöscht werden.", address_missing: "Bitte Strasse, PLZ und Ort angeben.",
    input_invalid: "Bitte prüfen Sie die Eingaben.", email_invalid: "Die E-Mail-Adresse ist ungültig.", password_too_short: "Das Passwort braucht mindestens 10 Zeichen.",
    site_url_invalid: "Die Adresse der Webseite muss mit https:// beginnen.", whatsapp_invalid: "Bitte die WhatsApp-Nummer international angeben, z. B. +41 79 123 45 67.",
    escalation_minutes_invalid: "Bitte eine Zahl in Minuten angeben.", retention_days_invalid: "Bitte eine Zahl in Tagen angeben.", self: "Das eigene Login lässt sich hier nicht entfernen.",
    login_failed: "Das Login konnte nicht angelegt werden.", rows_invalid: "Die Datei enthält keine oder mehr als 500 Zeilen.",
  };
  const state = { tab: "stats", data: null, stats: null, days: 90, sample: false, form: null, busy: false };

  function el(tag, props = {}, ...children) {
    const node = document.createElementNS(props.svg ? "http://www.w3.org/2000/svg" : "http://www.w3.org/1999/xhtml", tag);
    for (const [key, value] of Object.entries(props)) {
      if (value == null || value === false || key === "svg") continue;
      if (key === "text") node.textContent = value;
      else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
      else if (key === "class") node.setAttribute("class", value);
      else if (value === true) node.setAttribute(key, "");
      else node.setAttribute(key, value);
    }
    for (const child of children.flat(Infinity)) if (child != null && child !== false) node.append(child);
    return node;
  }

  let toastTimer = null;
  function toast(message, bad = false) {
    const box = $("toast");
    box.textContent = message;
    box.className = bad ? "toast bad" : "toast";
    box.hidden = true;
    void box.offsetWidth;
    box.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { box.hidden = true; }, 4200);
  }

  const api = (action, extra) => window.Auth.call(window.PILOT_API, action, extra);
  const chf = (n) => `CHF ${Number(n).toLocaleString("de-CH", { maximumFractionDigits: 0 })}`;
  const dateTime = (iso) => new Date(iso).toLocaleString("de-CH", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  const address = (p) => `${p.street}, ${p.zip} ${p.city}`;

  // Schreibende Aktion: bei Erfolg neu laden und melden, sonst die Ursache nennen
  async function run(action, extra, okMessage) {
    if (state.busy) return false;
    state.busy = true;
    const { status, data } = await api(action, extra).catch(() => ({ status: 0, data: {} }));
    state.busy = false;
    if (status === 401) { logout("Die Anmeldung ist abgelaufen."); return false; }
    if (status !== 200) { toast(ERRORS[data.error] ?? "Das hat nicht geklappt. Bitte nochmals versuchen.", true); return false; }
    if (okMessage) toast(typeof okMessage === "function" ? okMessage(data) : okMessage);
    state.form = null;
    await load();
    return data;
  }

  // ------------------------------------------------------------ Formularbausteine
  function field(id, label, value = "", attrs = {}) {
    const { full, hint, ...rest } = attrs;
    return el("div", { class: full ? "field full" : "field" }, el("label", { class: "label", for: id, text: label }),
      el("input", { id, class: "input", type: "text", value: value ?? "", autocomplete: "off", ...rest }),
      hint ? el("span", { class: "small muted", text: hint }) : null);
  }
  const val = (id) => $(id)?.value.trim() ?? "";
  function formBox(title, fields, onSave, saveLabel = "Speichern") {
    return el("form", { class: "form", novalidate: true, "aria-label": title, onsubmit: (e) => { e.preventDefault(); onSave(); } },
      el("h3", { class: "full", style: "margin:0;font-size:16px", text: title }), fields,
      el("div", { class: "btns" },
        el("button", { type: "button", class: "btn ghost small", onclick: () => { state.form = null; render(); }, text: "Abbrechen" }),
        el("button", { type: "submit", class: "btn small", text: saveLabel })));
  }
  function open(form, focusId) {
    state.form = form;
    render();
    $(focusId)?.focus();
  }
  // Löschen mit Rückfrage am Knopf selbst
  function removeButton(entity, id, label, okMessage) {
    let armed = false;
    const word = el("span", { text: "Löschen" });
    const button = el("button", { type: "button", class: "btn ghost small", onclick: () => {
      if (!armed) {
        armed = true;
        word.textContent = "Wirklich löschen?";
        setTimeout(() => { armed = false; word.textContent = "Löschen"; }, 4000);
        return;
      }
      run(entity === "team" ? "team_remove" : "remove", { entity, id }, (d) => (d.deactivated ? `${label} hat schon Einträge und wurde deaktiviert statt gelöscht.` : okMessage));
    } }, word, el("span", { class: "sr", text: `: ${label}` }));
    return button;
  }

  // ------------------------------------------------------------ CSV
  // Liest CSV mit Komma oder Strichpunkt, Anführungszeichen erlaubt. Erste Zeile sind die Spaltennamen.
  function parseCsv(text) {
    const clean = text.replace(/^\uFEFF/, "");
    const first = clean.split(/\r?\n/, 1)[0] ?? "";
    const sep = (first.match(/;/g) ?? []).length >= (first.match(/,/g) ?? []).length ? ";" : ",";
    const rows = [];
    let row = [], cell = "", quoted = false;
    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      if (quoted) {
        if (ch === '"' && clean[i + 1] === '"') { cell += '"'; i++; }
        else if (ch === '"') quoted = false;
        else cell += ch;
      } else if (ch === '"') quoted = true;
      else if (ch === sep) { row.push(cell); cell = ""; }
      else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && clean[i + 1] === "\n") i++;
        row.push(cell); cell = "";
        if (row.some((c) => c.trim() !== "")) rows.push(row);
        row = [];
      } else cell += ch;
    }
    row.push(cell);
    if (row.some((c) => c.trim() !== "")) rows.push(row);
    return rows;
  }
  // Ordnet Spaltennamen (deutsch oder englisch) den Feldern zu
  function csvRows(text, columns) {
    const rows = parseCsv(text);
    if (rows.length < 2) return [];
    const norm = (s) => s.toLowerCase().replace(/[^a-zäöü]/g, "");
    const index = {};
    rows[0].forEach((name, i) => {
      for (const [key, names] of Object.entries(columns)) if (names.includes(norm(name))) index[key] = i;
    });
    return rows.slice(1).map((r) => Object.fromEntries(Object.entries(index).map(([key, i]) => [key, (r[i] ?? "").trim()])));
  }
  function importer(entity, columns, sample, label) {
    const input = el("input", { type: "file", accept: ".csv,text/csv", class: "sr", id: `csv-${entity}`, onchange: async (e) => {
      const file = e.target.files[0];
      e.target.value = "";
      if (!file) return;
      const rows = csvRows(await file.text(), columns);
      if (rows.length === 0) return toast("In der Datei wurden keine passenden Spalten gefunden. Bitte die Vorlage verwenden.", true);
      run("import", { entity, rows }, (d) => `${d.created} neu, ${d.updated} aktualisiert${d.units ? `, ${d.units} Wohnungen` : ""}${d.skipped.length ? `; übersprungen: Zeile ${d.skipped.map((n) => n + 1).join(", ")}` : ""}.`);
    } });
    return [
      el("label", { class: "btn ghost small", for: `csv-${entity}`, tabindex: "0", onkeydown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.click(); } }, text: "CSV importieren" }), input,
      el("a", { class: "btn link", style: "min-height:44px;font-size:13px", download: `${label}-Vorlage.csv`, href: `data:text/csv;charset=utf-8,${encodeURIComponent("\uFEFF" + sample)}`, text: "Vorlage" }),
    ];
  }

  // ------------------------------------------------------------ Liegenschaften
  function panelProperties(d) {
    const f = state.form;
    const base = d.settings.site_url;
    return [
      el("div", { class: "head" }, el("h2", { text: "Liegenschaften und Wohnungen" }),
        importer("properties", { street: ["strasse", "street", "adresse"], zip: ["plz", "zip"], city: ["ort", "city"], name: ["name", "bezeichnung"], owner_name: ["eigentümer", "eigentuemer", "owner"], units: ["wohnungen", "units", "einheiten"] },
          "Strasse;PLZ;Ort;Name;Eigentümer;Wohnungen\nSeestrasse 5;8002;Zürich;Haus am See;Muster Anlagen AG;EG|1. OG links|1. OG rechts\n", "Liegenschaften"),
        el("button", { type: "button", class: "btn small", onclick: () => open({ kind: "property", row: {} }, "f-street"), text: "Liegenschaft hinzufügen" })),
      el("p", { class: "muted", text: "Jede Liegenschaft hat einen eigenen Code. Der QR-Aushang führt Mieter direkt zum Formular dieser Liegenschaft, mit den richtigen Wohnungen zur Auswahl." }),
      f?.kind === "property" ? formBox(f.row.id ? "Liegenschaft bearbeiten" : "Neue Liegenschaft", [
        field("f-street", "Strasse und Nummer", f.row.street, { required: true }), field("f-name", "Bezeichnung (freiwillig)", f.row.name),
        field("f-zip", "PLZ", f.row.zip, { inputmode: "numeric", required: true }), field("f-city", "Ort", f.row.city, { required: true }),
        field("f-owner", "Eigentümer (freiwillig)", f.row.owner_name, { full: true }),
      ], () => run("save", { entity: "property", row: { id: f.row.id, street: val("f-street"), name: val("f-name"), zip: val("f-zip"), city: val("f-city"), owner_name: val("f-owner") } }, "Liegenschaft gespeichert.")) : null,
      el("div", { class: "rows" }, d.properties.length === 0 ? el("p", { class: "empty", text: "Noch keine Liegenschaft erfasst." }) : d.properties.map((p) => {
        const link = `${base}?p=${p.code}`;
        const poster = `aushang.html?${new URLSearchParams({ org: d.settings.display_name, addr: address(p), p: p.code, base, ...(d.settings.whatsapp_number ? { wa: d.settings.whatsapp_number } : {}) })}`;
        return el("div", { class: "row" },
          el("div", { class: "main" }, el("b", { text: address(p) }),
            el("span", { class: "muted", text: [p.name, p.owner_name, `${p.tickets} Meldung${p.tickets === 1 ? "" : "en"}`].filter(Boolean).join(" · ") }),
            el("div", { class: "tags", role: "list", "aria-label": `Wohnungen ${address(p)}` }, p.units.map((u) => el("span", { class: "tag", role: "listitem" }, u.label,
              el("button", { type: "button", "aria-label": `Wohnung ${u.label} entfernen`, text: "×", onclick: () => run("remove", { entity: "unit", id: u.id }, `Wohnung ${u.label} entfernt.`) })))),
            f?.kind === "unit" && f.property === p.id ? null : el("button", { type: "button", class: "tag", style: "align-self:flex-start;border:1.5px dashed var(--field);background:none;color:var(--ink);min-height:28px", onclick: () => open({ kind: "unit", property: p.id }, "f-unit"), text: "+ Wohnung" }),
            f?.kind === "unit" && f.property === p.id ? el("form", { style: "display:flex;flex-wrap:wrap;gap:8px;margin-top:6px", novalidate: true, onsubmit: (e) => { e.preventDefault(); if (val("f-unit")) run("save", { entity: "unit", row: { property_id: p.id, label: val("f-unit") } }, "Wohnung hinzugefügt."); } },
              el("label", { class: "sr", for: "f-unit", text: `Neue Wohnung für ${address(p)}` }),
              el("input", { id: "f-unit", class: "input", style: "min-height:44px;max-width:220px;padding:8px 11px;font-size:14px", placeholder: "z. B. 2. OG links", autocomplete: "off" }),
              el("button", { type: "submit", class: "btn small", text: "Hinzufügen" }),
              el("button", { type: "button", class: "btn ghost small", onclick: () => { state.form = null; render(); }, text: "Abbrechen" })) : null,
            el("span", { class: "small muted" }, "Link für Mieter: ", el("code", { text: link }))),
          el("div", { class: "acts" },
            el("a", { class: "btn small", href: poster, target: "_blank", rel: "noopener", text: "QR-Aushang" }),
            el("button", { type: "button", class: "btn ghost small", onclick: () => open({ kind: "property", row: p }, "f-street"), text: "Bearbeiten" }),
            removeButton("property", p.id, address(p), "Liegenschaft gelöscht.")));
      })),
    ];
  }

  // ------------------------------------------------------------ Handwerker
  function panelContractors(d) {
    const f = state.form;
    return [
      el("div", { class: "head" }, el("h2", { text: "Handwerker" }),
        importer("contractors", { company: ["firma", "company", "name"], contact_name: ["kontakt", "kontaktperson", "contact"], email: ["email", "mail"], phone: ["telefon", "phone", "tel"], trades: ["gewerke", "gewerk", "trades"] },
          `Firma;Kontakt;E-Mail;Telefon;Gewerke\nSanitär Beispiel GmbH;Petra Beispiel;auftrag@sanitaer-beispiel.ch;044 000 00 00;sanitaer|heizung\n`, "Handwerker"),
        el("button", { type: "button", class: "btn small", onclick: () => open({ kind: "contractor", row: { trades: [] } }, "f-company"), text: "Handwerker hinzufügen" })),
      el("p", { class: "muted", text: `Pro Gewerk schlägt das Backoffice den passenden Partner vor. Gewerke in der CSV-Datei: ${d.trades.join(", ")}.` }),
      f?.kind === "contractor" ? formBox(f.row.id ? "Handwerker bearbeiten" : "Neuer Handwerker", [
        field("f-company", "Firma", f.row.company, { required: true }), field("f-contact", "Kontaktperson (freiwillig)", f.row.contact_name),
        field("f-email", "E-Mail für Aufträge", f.row.email, { type: "email" }), field("f-phone", "Telefon (freiwillig)", f.row.phone, { type: "tel" }),
        el("fieldset", { class: "full", style: "border:none;padding:0;margin:0" }, el("legend", { class: "label", style: "padding:0;margin-bottom:6px", text: "Gewerke" }),
          el("div", { class: "checks" }, d.trades.map((t) => el("label", {}, el("input", { type: "checkbox", name: "trade", value: t, checked: f.row.trades.includes(t) }), TRADE[t] ?? t)))),
        f.row.id ? el("label", { class: "checks full" }, el("label", {}, el("input", { type: "checkbox", id: "f-active", checked: f.row.active !== false }), "Aktiv: wird für neue Aufträge vorgeschlagen")) : null,
      ], () => run("save", { entity: "contractor", row: { id: f.row.id, company: val("f-company"), contact_name: val("f-contact"), email: val("f-email"), phone: val("f-phone"),
        trades: [...document.querySelectorAll('input[name="trade"]:checked')].map((c) => c.value), active: $("f-active") ? $("f-active").checked : true } }, "Handwerker gespeichert.")) : null,
      el("div", { class: "rows" }, d.contractors.length === 0 ? el("p", { class: "empty", text: "Noch kein Handwerker erfasst." }) : d.contractors.map((c) => el("div", { class: c.active ? "row" : "row off" },
        el("div", { class: "main" }, el("b", { text: c.company + (c.active ? "" : " (inaktiv)") }),
          el("span", { class: "muted", text: [c.contact_name, c.email, c.phone, c.orders === 1 ? "1 Auftrag" : `${c.orders} Aufträge`].filter(Boolean).join(" · ") }),
          el("div", { class: "tags" }, c.trades.map((t) => el("span", { class: "tag", text: TRADE[t] ?? t })))),
        el("div", { class: "acts" },
          el("button", { type: "button", class: "btn ghost small", onclick: () => open({ kind: "contractor", row: c }, "f-company"), text: "Bearbeiten" }),
          removeButton("contractor", c.id, c.company, "Handwerker gelöscht."))))),
    ];
  }

  // ------------------------------------------------------------ Pikett
  function panelOncall(d) {
    const f = state.form;
    const where = (id) => (id ? address(d.properties.find((p) => p.id === id) ?? { street: "?", zip: "", city: "" }) : "alle Liegenschaften");
    return [
      el("div", { class: "head" }, el("h2", { text: "Pikett bei Notfällen" }),
        el("button", { type: "button", class: "btn small", onclick: () => open({ kind: "oncall", row: { position: d.oncall.length + 1 } }, "f-oname"), text: "Person hinzufügen" })),
      el("p", { class: "muted", text: `Bei einem Notfall erhält die erste Person der Liste eine E-Mail mit einem Link zum Übernehmen. Bestätigt sie nicht innert ${d.settings.escalation_minutes} Minuten, geht der Alarm an die nächste. Personen einer einzelnen Liegenschaft kommen vor jenen für alle.` }),
      d.oncall.length === 0 ? el("p", { class: "note warn", text: "Die Liste ist leer: Bei einem Notfall wird niemand alarmiert." }) : null,
      d.mail_configured ? null : el("p", { class: "note warn", text: "Der E-Mail-Versand ist noch nicht eingerichtet. Alarme werden angelegt, aber nicht zugestellt (siehe Benachrichtigungen)." }),
      f?.kind === "oncall" ? formBox(f.row.id ? "Pikett-Person bearbeiten" : "Neue Pikett-Person", [
        field("f-oname", "Name", f.row.name, { required: true }), field("f-oemail", "E-Mail für den Alarm", f.row.email, { type: "email", required: true }),
        field("f-ophone", "Telefon (freiwillig)", f.row.phone, { type: "tel" }), field("f-opos", "Reihenfolge", f.row.position, { inputmode: "numeric", hint: "1 wird zuerst alarmiert" }),
        el("div", { class: "field full" }, el("label", { class: "label", for: "f-oprop", text: "Zuständig für" }),
          el("select", { id: "f-oprop", class: "input" }, el("option", { value: "", text: "alle Liegenschaften" }), d.properties.map((p) => el("option", { value: p.id, selected: p.id === f.row.property_id, text: address(p) })))),
      ], () => run("save", { entity: "oncall", row: { id: f.row.id, name: val("f-oname"), email: val("f-oemail"), phone: val("f-ophone"), position: val("f-opos"), property_id: $("f-oprop").value || null } }, "Pikett-Person gespeichert.")) : null,
      el("div", { class: "rows" }, d.oncall.length === 0 ? el("p", { class: "empty", text: "Noch niemand erfasst." }) : d.oncall.map((o) => el("div", { class: "row" },
        el("div", { class: "main" }, el("b", { text: `${o.position}. ${o.name}` }), el("span", { class: "muted", text: [o.email, o.phone, where(o.property_id)].filter(Boolean).join(" · ") })),
        el("div", { class: "acts" },
          el("button", { type: "button", class: "btn ghost small", onclick: () => open({ kind: "oncall", row: o }, "f-oname"), text: "Bearbeiten" }),
          removeButton("oncall", o.id, o.name, "Pikett-Person entfernt."))))),
    ];
  }

  // ------------------------------------------------------------ Team
  function panelTeam(d) {
    const f = state.form;
    return [
      el("div", { class: "head" }, el("h2", { text: "Team und Logins" }),
        el("button", { type: "button", class: "btn small", onclick: () => open({ kind: "team", row: {} }, "f-tname"), text: "Person hinzufügen" })),
      el("p", { class: "muted", text: "Jede Person erhält ein eigenes Login mit E-Mail und Passwort für Backoffice und Verwaltung. Sie legen das erste Passwort fest und geben es der Person weiter. Der gemeinsame Zugangscode der Demo gilt daneben weiter." }),
      f?.kind === "team" ? formBox(f.row.id ? "Passwort neu setzen" : "Neue Person", [
        field("f-tname", "Name", f.row.name, { required: true }), field("f-temail", "E-Mail", f.row.email, { type: "email", required: true, readonly: Boolean(f.row.id) }),
        field("f-tpass", "Passwort (mindestens 10 Zeichen)", "", { type: "password", autocomplete: "new-password", required: true }),
        el("div", { class: "field" }, el("label", { class: "label", for: "f-trole", text: "Rolle" }),
          el("select", { id: "f-trole", class: "input" }, Object.entries(ROLE).map(([k, v]) => el("option", { value: k, selected: k === (f.row.role ?? "manager"), text: v })))),
      ], () => run("team_add", { name: val("f-tname"), email: val("f-temail"), password: $("f-tpass").value, role: $("f-trole").value }, "Login gespeichert."), "Login speichern") : null,
      el("div", { class: "rows" }, d.team.map((m) => el("div", { class: m.active ? "row" : "row off" },
        el("div", { class: "main" }, el("b", { text: m.name }), el("span", { class: "muted", text: [m.email, ROLE[m.role] ?? m.role, m.has_login ? "mit Login" : "ohne Login", m.active ? null : "inaktiv"].filter(Boolean).join(" · ") })),
        el("div", { class: "acts" },
          el("button", { type: "button", class: "btn ghost small", onclick: () => open({ kind: "team", row: m }, "f-tpass"), text: m.has_login ? "Passwort neu setzen" : "Login anlegen" }),
          removeButton("team", m.id, m.name, "Person entfernt."))))),
    ];
  }

  // ------------------------------------------------------------ Benachrichtigungen
  function panelOutbox(d) {
    const STATUS = { queued: ["wartet", "warn"], sent: ["gesendet", "ok"], failed: ["fehlgeschlagen", "danger"], skipped: ["nicht gesendet", "grey"] };
    return [
      el("div", { class: "head" }, el("h2", { text: "Benachrichtigungen" }),
        el("button", { type: "button", class: "btn ghost small", onclick: () => run("send_now", {}, (r) => (r.configured ? `${r.sent} gesendet, ${r.failed} fehlgeschlagen, ${r.skipped} übersprungen.` : "Der E-Mail-Versand ist nicht eingerichtet.")), text: "Jetzt senden" })),
      el("p", { class: "muted", text: "E-Mails an Handwerker (neuer Auftrag), an Mieter (Rückfrage, Handwerker beauftragt, Termin, erledigt, storniert; nur wenn der Mieter eine Adresse hinterlegt hat) und an das Pikett. Mieter erhalten sie in ihrer Sprache." }),
      d.mail_configured ? el("p", { class: "note ok", text: "Der E-Mail-Versand über Brevo ist eingerichtet. Wartende Nachrichten gehen innert einer Minute hinaus." })
        : el("p", { class: "note warn" }, "Der E-Mail-Versand ist noch nicht eingerichtet: Nachrichten werden hier angelegt, aber nicht zugestellt. Dafür in Supabase die Secrets ", el("code", { text: "BREVO_API_KEY" }), " und ", el("code", { text: "MAIL_FROM" }), " hinterlegen."),
      el("div", { class: "rows" }, d.outbox.length === 0 ? el("p", { class: "empty", text: "Noch keine Benachrichtigung." }) : d.outbox.map((n) => {
        const [label, tone] = STATUS[n.status] ?? [n.status, "grey"];
        return el("div", { class: "row" }, el("div", { class: "main" },
          el("b", { text: n.subject }),
          el("span", { class: "muted", text: [KIND[n.kind] ?? n.kind, n.recipient, dateTime(n.created_at), n.error].filter(Boolean).join(" · ") }),
          el("details", {}, el("summary", { class: "small", text: "Text ansehen" }), el("div", { class: "mail", text: n.body }))),
          el("span", { class: `pill ${tone}`, text: label }));
      })),
    ];
  }

  // ------------------------------------------------------------ Einstellungen
  function panelSettings(d) {
    const s = d.settings;
    return [
      el("div", { class: "head" }, el("h2", { text: "Einstellungen" })),
      el("form", { class: "form", novalidate: true, onsubmit: (e) => { e.preventDefault(); run("save", { entity: "settings", row: { display_name: val("s-name"), site_url: val("s-url"), whatsapp_number: val("s-wa"), escalation_minutes: val("s-esc"), retention_days: val("s-ret") } }, "Einstellungen gespeichert."); } },
        field("s-name", "Name der Verwaltung", s.display_name, { hint: "Steht auf der Mieter-Seite, in E-Mails und auf dem Aushang." }),
        field("s-url", "Adresse der Mieter-Seite", s.site_url, { type: "url", hint: "Grundlage für alle Links in E-Mails und QR-Codes." }),
        field("s-wa", "WhatsApp-Nummer (freiwillig)", s.whatsapp_number, { type: "tel", hint: "Erscheint auf dem QR-Aushang." }),
        field("s-esc", "Nachfassen beim Pikett nach Minuten", s.escalation_minutes, { inputmode: "numeric" }),
        field("s-ret", "Meldungen löschen nach Tagen", s.retention_days, { inputmode: "numeric", hint: "0 = nie löschen. Die Demo löscht nach 7 Tagen." }),
        el("div", { class: "btns" }, el("button", { type: "submit", class: "btn small", text: "Speichern" }))),
      el("div", { class: "rows" },
        el("div", { class: "row" }, el("div", { class: "main" }, el("b", { text: "Übersetzung und Einstufung (Claude)" })), el("span", { class: `pill ${d.ai_configured ? "ok" : "warn"}`, text: d.ai_configured ? "eingerichtet" : "fehlt" })),
        el("div", { class: "row" }, el("div", { class: "main" }, el("b", { text: "E-Mail-Versand (Brevo)" })), el("span", { class: `pill ${d.mail_configured ? "ok" : "warn"}`, text: d.mail_configured ? "eingerichtet" : "fehlt" })),
        el("div", { class: "row" }, el("div", { class: "main" }, el("b", { text: "WhatsApp-Eingang (Meta)" })), el("span", { class: `pill ${d.whatsapp_configured ? "ok" : "warn"}`, text: d.whatsapp_configured ? "eingerichtet" : "fehlt" }))),
    ];
  }

  // ------------------------------------------------------------ Auswertung
  // Beispiel für das Verkaufsgespräch: frei erfundene Zahlen, auf der Seite klar so bezeichnet
  const SAMPLE = {
    total: 375, digital: 163, emergencies: 9, open: 31, foreign_language: 156,
    weeks: [],
    channels: { qr: 74, widget: 52, whatsapp: 37, phone_manual: 212 },
    languages: [{ language: "de", n: 219 }, { language: "pt", n: 41 }, { language: "sq", n: 34 }, { language: "tr", n: 25 }, { language: "it", n: 21 }, { language: "sr", n: 16 }, { language: "ta", n: 11 }, { language: "ar", n: 8 }],
    hours: { to_triage: 1.4, to_dispatch: 3.2, to_done: 74, to_close: 96 },
    categories: [{ category: "Sanitär", n: 126, orders: 103, cost_sum: 35226, cost_avg: 342 }, { category: "Haushaltgeräte", n: 67, orders: 51, cost_sum: 19890, cost_avg: 390 }, { category: "Heizung", n: 51, orders: 39, cost_sum: 17160, cost_avg: 440 },
      { category: "Fenster, Türen, Storen", n: 48, orders: 37, cost_sum: 9620, cost_avg: 260 }, { category: "Elektro", n: 43, orders: 34, cost_sum: 7820, cost_avg: 230 }, { category: "Allgemein", n: 40, orders: 16, cost_sum: 2720, cost_avg: 170 }],
  };
  // Wochen des Beispiels: Telefon nimmt ab, digital nimmt zu
  SAMPLE.weeks = [[9, 21], [13, 24], [14, 22], [19, 26], [18, 23], [21, 25], [21, 24], [22, 23], [26, 24]].map(([digital, phone], i) => ({ week: new Date(Date.UTC(2026, 8, 28 + 7 * i)).toISOString().slice(0, 10), digital, total: digital + phone }));
  SAMPLE.total = SAMPLE.weeks.reduce((n, w) => n + w.total, 0);
  SAMPLE.digital = SAMPLE.weeks.reduce((n, w) => n + w.digital, 0);

  function duration(hours) {
    if (hours == null) return "–";
    if (hours < 1) return `${Math.max(Math.round(hours * 60), 1)} Min.`;
    if (hours < 48) return `${hours.toLocaleString("de-CH", { maximumFractionDigits: 1 })} Std.`;
    return `${(hours / 24).toLocaleString("de-CH", { maximumFractionDigits: 1 })} Tage`;
  }
  const percent = (part, all) => (all ? `${Math.round((100 * part) / all)} %` : "–");
  const weekLabel = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("de-CH", { day: "numeric", month: "numeric" });

  // Gestapelte Wochenbalken: digital unten, Telefon oben; Lücke von 2 px, oben abgerundet
  function weeksChart(weeks) {
    const W = 720, H = 240, left = 34, right = 8, top = 12, bottom = 30;
    const max = Math.max(...weeks.map((w) => w.total), 4);
    const step = max <= 8 ? 2 : max <= 20 ? 5 : max <= 50 ? 10 : Math.ceil(max / 5 / 10) * 10;
    const top_value = Math.ceil(max / step) * step;
    const y = (v) => top + (H - top - bottom) * (1 - v / top_value);
    const slot = (W - left - right) / weeks.length;
    const bar = Math.min(slot * 0.56, 44);
    const card = el("div", { class: "chartcard" });
    const tip = el("div", { class: "tip", hidden: true });
    const show = (w, cx) => {
      tip.replaceChildren(el("b", { text: `Woche ab ${weekLabel(w.week)}` }), el("br"), `Digital: ${w.digital}`, el("br"), `Telefon: ${w.total - w.digital}`, el("br"), `Anteil digital: ${percent(w.digital, w.total)}`);
      const box = svg.getBoundingClientRect(), host = card.getBoundingClientRect();
      tip.style.left = `${box.left - host.left + (cx / W) * box.width}px`;
      tip.style.top = `${box.top - host.top + (y(w.total) / H) * box.height - 8}px`;
      tip.hidden = false;
    };
    const svg = el("svg", { svg: true, class: "chart", viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Meldungen pro Woche, digital und per Telefon. Die Zahlen stehen in der Tabelle darunter." },
      Array.from({ length: top_value / step + 1 }, (_, i) => i * step).map((v) => [
        el("line", { svg: true, class: "grid", x1: left, x2: W - right, y1: y(v), y2: y(v) }),
        el("text", { svg: true, x: left - 6, y: y(v) + 4, "text-anchor": "end", text: String(v) })]),
      weeks.map((w, i) => {
        const cx = left + slot * (i + 0.5), x = cx - bar / 2, phone = w.total - w.digital;
        const yd = y(w.digital), yt = y(w.total), base = y(0);
        const rounded = (yy, h) => `M${x},${yy + h} V${yy + Math.min(4, h)} Q${x},${yy} ${x + Math.min(4, bar / 2)},${yy} H${x + bar - Math.min(4, bar / 2)} Q${x + bar},${yy} ${x + bar},${yy + Math.min(4, h)} V${yy + h} Z`;
        return el("g", { svg: true, class: "week", tabindex: "0", role: "img", "aria-label": `Woche ab ${weekLabel(w.week)}: ${w.digital} digital, ${phone} Telefon`,
          onmouseenter: () => show(w, cx), onmouseleave: () => { tip.hidden = true; }, onfocus: () => show(w, cx), onblur: () => { tip.hidden = true; } },
          el("rect", { svg: true, class: "hit", x: cx - slot / 2, y: top, width: slot, height: H - top - bottom, fill: "transparent", rx: 6 }),
          w.digital > 0 ? (phone > 0 ? el("rect", { svg: true, x, y: yd, width: bar, height: base - yd, fill: "var(--s1)" }) : el("path", { svg: true, d: rounded(yd, base - yd), fill: "var(--s1)" })) : null,
          phone > 0 ? el("path", { svg: true, d: rounded(yt, Math.max(yd - yt - (w.digital > 0 ? 2 : 0), 1)), fill: "var(--s2)" }) : null,
          el("text", { svg: true, x: cx, y: H - 10, "text-anchor": "middle", text: weekLabel(w.week) }));
      }));
    card.append(el("h3", { text: "Meldungen pro Woche" }),
      el("div", { class: "legend" }, el("span", {}, el("i", { style: "background:var(--s1)" }), "Digital (Webseite, QR-Code, WhatsApp)"), el("span", {}, el("i", { style: "background:var(--s2)" }), "Telefon, von der Verwaltung erfasst")),
      svg, tip,
      el("details", {}, el("summary", { class: "small", text: "Zahlen als Tabelle" }),
        el("table", {}, el("thead", {}, el("tr", {}, ["Woche ab", "Digital", "Telefon", "Anteil digital"].map((h, i) => el("th", { class: i ? "num" : null, scope: "col", text: h })))),
          el("tbody", {}, weeks.map((w) => el("tr", {}, el("td", { text: weekLabel(w.week) }), el("td", { class: "num", text: String(w.digital) }), el("td", { class: "num", text: String(w.total - w.digital) }), el("td", { class: "num", text: percent(w.digital, w.total) })))))));
    return card;
  }

  function panelStats() {
    const s = state.sample ? SAMPLE : state.stats;
    const head = el("div", { class: "head" }, el("h2", { text: "Auswertung" }),
      state.sample ? el("span", { class: "pill warn", text: "Beispieldaten, frei erfunden" }) : null,
      el("label", { class: "sr", for: "st-days", text: "Zeitraum" }),
      el("select", { id: "st-days", class: "input", style: "width:auto;min-height:44px;padding:6px 40px 6px 12px;font-size:14px", disabled: state.sample, onchange: (e) => { state.days = Number(e.target.value); loadStats(); } },
        [[30, "letzte 30 Tage"], [90, "letzte 90 Tage"], [365, "letzte 12 Monate"]].map(([v, t]) => el("option", { value: v, selected: v === state.days, text: t }))),
      el("button", { type: "button", class: "btn ghost small", "aria-pressed": String(state.sample), onclick: () => { state.sample = !state.sample; render(); }, text: state.sample ? "Echte Zahlen zeigen" : "Beispiel zeigen" }));
    if (!s) return [head, el("p", { class: "muted", role: "status", text: "Auswertung wird geladen …" })];
    const most = Math.max(...s.languages.map((l) => l.n), 1);
    return [head,
      !state.sample && s.total < 10 ? el("p", { class: "note", text: `Im Zeitraum liegen erst ${s.total} Meldungen vor; die Demo löscht Meldungen nach der eingestellten Frist. «Beispiel zeigen» zeigt, wie die Auswertung nach einigen Wochen Pilot aussieht.` }) : null,
      el("section", { class: "kpis", "aria-label": "Kennzahlen" },
        el("div", { class: "kpi" }, el("span", { text: "Anteil digital erfasst" }), el("b", { text: percent(s.digital, s.total) }), el("span", { text: `${s.digital} von ${s.total} Meldungen` })),
        el("div", { class: "kpi" }, el("span", { text: "In einer Fremdsprache" }), el("b", { text: percent(s.foreign_language, s.total) }), el("span", { text: "automatisch auf Deutsch übersetzt" })),
        el("div", { class: "kpi" }, el("span", { text: "Notfälle" }), el("b", { text: String(s.emergencies) }), el("span", { text: `${s.open} Meldungen offen` })),
        el("div", { class: "kpi" }, el("span", { text: "Bis zum Auftrag (Median)" }), el("b", { text: duration(s.hours.to_dispatch) }), el("span", { text: `Einstufung nach ${duration(s.hours.to_triage)}` })),
        el("div", { class: "kpi" }, el("span", { text: "Bis erledigt (Median)" }), el("b", { text: duration(s.hours.to_done) }), el("span", { text: `Abschluss nach ${duration(s.hours.to_close)}` }))),
      s.weeks.length ? weeksChart(s.weeks) : null,
      el("div", { class: "chartcard" }, el("h3", { text: "Kategorien und Kosten" }),
        el("div", { style: "overflow-x:auto" }, el("table", {}, el("thead", {}, el("tr", {}, ["Kategorie", "Meldungen", "Rapporte mit Betrag", "Kosten total", "Kosten pro Auftrag"].map((h, i) => el("th", { class: i ? "num" : null, scope: "col", text: h })))),
          el("tbody", {}, s.categories.length === 0 ? el("tr", {}, el("td", { colspan: "5", class: "muted", text: "Noch keine Meldungen." })) : s.categories.map((c) => el("tr", {},
            el("td", { text: c.category }), el("td", { class: "num", text: String(c.n) }), el("td", { class: "num", text: String(c.orders) }),
            el("td", { class: "num", text: c.orders ? chf(c.cost_sum) : "–" }), el("td", { class: "num", text: c.cost_avg != null ? chf(c.cost_avg) : "–" }))))))),
      el("div", { class: "chartcard" }, el("h3", { text: "Sprachen der Meldungen" }),
        s.languages.length === 0 ? el("p", { class: "muted", text: "Noch keine Meldungen." }) : s.languages.map((l) => el("div", { class: "hbar" },
          el("span", { text: LANG[l.language] ?? l.language }), el("i", { style: `width:${(100 * l.n) / most}%`, "aria-hidden": "true" }), el("span", { text: String(l.n) }))),
        el("p", { class: "small muted", text: `Kanäle: ${Object.entries(s.channels).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${CHANNEL[k] ?? k} ${n}`).join(", ") || "–"}` })),
    ];
  }

  // ------------------------------------------------------------ Rahmen
  function render() {
    const tabs = $("tabs");
    const focused = document.activeElement?.dataset?.tab;
    tabs.replaceChildren(...TABS.map(([key, label]) => el("button", { type: "button", class: "tab", "data-tab": key, "aria-pressed": String(state.tab === key), onclick: () => { state.tab = key; state.form = null; render(); }, text: label })));
    if (focused) tabs.querySelector(`[data-tab="${focused}"]`)?.focus();
    const d = state.data;
    const panel = { stats: panelStats, properties: panelProperties, contractors: panelContractors, oncall: panelOncall, team: panelTeam, outbox: panelOutbox, settings: panelSettings }[state.tab];
    $("panel").replaceChildren(el("section", { class: "panel stack", style: "gap:14px" }, panel(d)));
  }

  async function load() {
    const { status, data } = await api("admin_get").catch(() => ({ status: 0, data: {} }));
    if (status === 401) return logout(window.Auth.personal ? "Dieses Login hat keinen Zugriff." : "Der Zugangscode stimmt nicht.");
    if (status !== 200) return false;
    state.data = data;
    $("brand").textContent = data.settings.display_name;
    $("me").textContent = data.me.via === "login" ? data.me.name : "Zugangscode";
    render();
    return true;
  }
  async function loadStats() {
    state.stats = null;
    if (state.tab === "stats") render();
    const { status, data } = await api("stats", { days: state.days }).catch(() => ({ status: 0, data: {} }));
    if (status === 200) state.stats = data;
    if (state.tab === "stats") render();
  }

  function logout(message) {
    window.Auth.signOut();
    $("app").hidden = true;
    $("tools").hidden = true;
    $("gate").hidden = false;
    $("gate-error").textContent = message ?? "";
    $("gate-error").hidden = !message;
    return false;
  }
  async function login(secret, email) {
    if (email) {
      if (!(await window.Auth.signIn(email, secret))) return logout("E-Mail oder Passwort stimmen nicht.");
    } else if (secret) window.Auth.useCode(secret);
    if (!(await load())) {
      if ($("gate-error").hidden) logout("Die Demo ist gerade nicht erreichbar.");
      return;
    }
    $("gate").hidden = true;
    $("app").hidden = false;
    $("tools").hidden = false;
    loadStats();
  }
  $("gate").addEventListener("submit", (e) => {
    e.preventDefault();
    $("gate-error").hidden = true;
    login($("code").value.trim(), $("email").value.trim());
  });
  $("logout").addEventListener("click", () => logout());
  if (window.Auth.active) login();
})();
