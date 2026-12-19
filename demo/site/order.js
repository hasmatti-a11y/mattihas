(() => {
  const $ = (id) => document.getElementById(id);
  const token = new URLSearchParams(location.search).get("o") ?? "";
  const VIEWS = ["view-loading", "view-missing", "view-offer", "view-slots", "view-scheduled", "view-report", "view-done", "view-declined", "view-cancelled"];
  const state = { order: null, slots: [], slot: -1, photo: null, busy: false };

  // Ganze Beträge ohne Rappen, sonst mit zwei Stellen
  const chf = (n) => `CHF ${Number(n).toLocaleString("de-CH", Number.isInteger(Number(n)) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  async function api(action, extra = {}) {
    const response = await fetch(window.DEMO_API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, token, ...extra }) });
    return { ok: response.ok, status: response.status, data: await response.json().catch(() => ({})) };
  }

  // Schritte gleiten in ihrer Richtung herein: vorwärts von rechts, zurück von links
  const FLOW = ["view-offer", "view-slots", "view-scheduled", "view-report", "view-done"];
  let current = "view-loading";
  function show(view) {
    const from = FLOW.indexOf(current), to = FLOW.indexOf(view);
    $(view).classList.toggle("fwd", from >= 0 && to > from);
    $(view).classList.toggle("back", to >= 0 && from > to);
    current = view;
    for (const id of VIEWS) $(id).hidden = id !== view;
    window.scrollTo(0, 0);
    $(view).querySelector("h1")?.focus({ preventScroll: true });
  }

  function fact(list, label, value) {
    if (!value) return;
    const row = document.createElement("div");
    row.className = "fact";
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = value;
    row.append(dt, dd);
    list.append(row);
  }

  function when(o) {
    const start = new Date(o.scheduled_start), end = new Date(o.scheduled_end);
    const day = start.toLocaleDateString("de-CH", { weekday: "long", day: "numeric", month: "long" });
    const hm = (d) => d.toLocaleTimeString("de-CH", { hour: "2-digit", minute: "2-digit" });
    return `${day}, ${hm(start)} bis ${hm(end)} Uhr`;
  }

  // Zeitfenster der nächsten drei Arbeitstage; bei einem Notfall zuerst «so schnell wie möglich»
  function buildSlots(emergency) {
    const slots = [];
    const now = new Date();
    if (emergency) {
      const end = new Date(now.getTime() + 2 * 3600e3);
      slots.push({ label: "So schnell wie möglich", time: "innert 2 Stunden", start: now, end });
    }
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let added = 0;
    while (added < 3) {
      day.setDate(day.getDate() + 1);
      if (day.getDay() === 0 || day.getDay() === 6) continue;
      for (const [from, to] of [[8, 10], [13, 15]]) {
        const start = new Date(day); start.setHours(from, 0, 0, 0);
        const end = new Date(day); end.setHours(to, 0, 0, 0);
        slots.push({ label: start.toLocaleDateString("de-CH", { weekday: "long", day: "numeric", month: "long" }), time: `${String(from).padStart(2, "0")}:00 bis ${to}:00`, start, end });
      }
      added++;
    }
    return slots;
  }

  function renderSlots() {
    const box = $("slots");
    box.replaceChildren();
    state.slots.forEach((s, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "slot";
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(i === state.slot));
      b.tabIndex = i === state.slot || (state.slot < 0 && i === 0) ? 0 : -1;
      const a = document.createElement("span"); a.textContent = s.label;
      const c = document.createElement("span"); c.textContent = s.time;
      b.append(a, c);
      b.addEventListener("click", () => pick(i));
      b.addEventListener("keydown", (e) => {
        const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        pick((i + step + state.slots.length) % state.slots.length);
      });
      box.append(b);
    });
  }

  function pick(i) {
    state.slot = i;
    $("slot-error").hidden = true;
    renderSlots();
    $("slots").children[i].focus();
  }

  function render(o) {
    state.order = o;
    document.title = `Auftrag ${o.number} – Demo`;
    if (o.status === "sent") {
      $("o-number").textContent = o.number;
      $("o-contractor").textContent = o.contractor;
      $("o-title").textContent = o.title ?? "Auftrag";
      $("o-emergency").hidden = !o.is_emergency;
      const facts = $("o-facts");
      facts.replaceChildren();
      fact(facts, "Ort", o.address);
      fact(facts, "Wohnung", [o.unit, o.room].filter(Boolean).join(", "));
      fact(facts, "Kategorie", o.category);
      fact(facts, "Kostendach", `${chf(o.cost_cap_chf)}, ohne Rückfrage ausführbar`);
      $("o-text").textContent = o.text ?? "";
      const photos = $("o-photos");
      photos.replaceChildren();
      for (const p of o.photos ?? []) {
        if (!p.url) continue;
        const img = document.createElement("img");
        img.src = p.url;
        img.alt = p.caption ?? "Foto";
        img.loading = "lazy";
        photos.append(img);
      }
      return show("view-offer");
    }
    if (o.status === "scheduled") {
      $("s-when").textContent = when(o);
      $("s-where").textContent = [o.address, o.unit, o.room].filter(Boolean).join(", ");
      $("s-title").textContent = `${o.number} · ${o.title ?? ""}`;
      $("s-cap").textContent = chf(o.cost_cap_chf);
      $("amount-hint").textContent = `Über ${chf(o.cost_cap_chf)} prüft die Verwaltung die Freigabe.`;
      return show("view-scheduled");
    }
    if (o.status === "done") {
      const facts = $("d-facts");
      facts.replaceChildren();
      fact(facts, "Auftrag", `${o.number} · ${o.title ?? ""}`);
      fact(facts, "Ausgeführt", o.completion_note);
      fact(facts, "Betrag", o.invoiced_amount_chf != null ? chf(o.invoiced_amount_chf) : "");
      $("d-over").hidden = !(o.invoiced_amount_chf != null && Number(o.invoiced_amount_chf) > Number(o.cost_cap_chf));
      return show("view-done");
    }
    if (o.status === "declined") return show("view-declined");
    if (o.status === "cancelled") return show("view-cancelled");
    show("view-missing");
  }

  async function load() {
    const { ok, data } = await api("order").catch(() => ({ ok: false, data: {} }));
    if (!ok) return show("view-missing");
    render(data);
  }

  async function respond(extra, errorBox, button) {
    if (state.busy) return;
    state.busy = true;
    button.disabled = true;
    errorBox.hidden = true;
    const { ok, data } = await api("order_respond", extra).catch(() => ({ ok: false, data: { error: "network" } }));
    state.busy = false;
    button.disabled = false;
    if (ok) return load();
    if (data.error === "wrong_status") return load(); // jemand war schneller: aktuellen Stand zeigen
    errorBox.textContent = data.error === "network" ? "Das hat nicht geklappt. Bitte prüfen Sie die Verbindung und versuchen Sie es nochmals."
      : data.error === "slot_invalid" ? "Dieses Zeitfenster geht nicht mehr. Bitte wählen Sie ein anderes."
      : data.error === "amount_invalid" ? "Bitte geben Sie einen gültigen Betrag ein."
      : "Das hat nicht geklappt. Bitte laden Sie die Seite neu.";
    errorBox.hidden = false;
  }

  // Foto verkleinern wie auf der Mieter-Seite
  function shrink(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 1568 / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
        resolve({ preview: dataUrl, data: dataUrl.slice(dataUrl.indexOf(",") + 1) });
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("unreadable")); };
      img.src = url;
    });
  }

  function renderPhoto() {
    for (const el of $("thumbs").querySelectorAll(".thumb")) el.remove();
    $("addphoto").hidden = Boolean(state.photo);
    if (!state.photo) return;
    const wrap = document.createElement("div");
    wrap.className = "thumb";
    const img = document.createElement("img");
    img.src = state.photo.preview;
    img.alt = "Foto nachher";
    const del = document.createElement("button");
    del.type = "button";
    del.textContent = "×";
    del.setAttribute("aria-label", "Foto entfernen");
    del.addEventListener("click", () => { state.photo = null; renderPhoto(); $("addphoto").focus(); });
    wrap.append(img, del);
    $("thumbs").prepend(wrap);
  }

  $("accept").addEventListener("click", () => {
    state.slots = buildSlots(state.order.is_emergency);
    state.slot = -1;
    renderSlots();
    show("view-slots");
  });
  let declineArmed = false;
  $("decline").addEventListener("click", () => {
    if (!declineArmed) {
      declineArmed = true;
      $("decline").textContent = "Wirklich ablehnen?";
      setTimeout(() => { declineArmed = false; $("decline").textContent = "Ablehnen"; }, 4000);
      return;
    }
    respond({ response: "decline" }, $("offer-error"), $("decline"));
  });
  $("slots-back").addEventListener("click", () => show("view-offer"));
  $("slots-confirm").addEventListener("click", () => {
    const s = state.slots[state.slot];
    if (!s) {
      $("slot-error").textContent = "Bitte wählen Sie ein Zeitfenster.";
      $("slot-error").hidden = false;
      return;
    }
    respond({ response: "accept", starts_at: s.start.toISOString(), ends_at: s.end.toISOString() }, $("slot-error"), $("slots-confirm"));
  });
  $("to-report").addEventListener("click", () => show("view-report"));
  $("report-back").addEventListener("click", () => show("view-scheduled"));
  $("file").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      state.photo = await shrink(file);
      $("report-error").hidden = true;
    } catch {
      $("report-error").textContent = "Das Foto konnte nicht gelesen werden. Bitte ein anderes wählen.";
      $("report-error").hidden = false;
    }
    renderPhoto();
  });
  $("addphoto").addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("file").click(); }
  });
  $("view-report").addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = $("amount").value.trim().replace(/['’\s]/g, "").replace(",", ".");
    const amount = raw === "" ? null : Number(raw);
    if (amount !== null && (!Number.isFinite(amount) || amount < 0)) {
      $("report-error").textContent = "Bitte geben Sie den Betrag als Zahl ein, zum Beispiel 180.";
      $("report-error").hidden = false;
      $("amount").focus();
      return;
    }
    const extra = { response: "done", note: $("note").value.trim() };
    if (amount !== null) extra.amount_chf = amount;
    if (state.photo) extra.photo = { data: state.photo.data };
    respond(extra, $("report-error"), $("report-send"));
  });

  if (!/^[0-9a-f]{32}$/.test(token)) show("view-missing");
  else load();
})();
