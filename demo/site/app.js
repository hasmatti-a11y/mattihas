(() => {
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  // Räume werden der Verwaltung immer auf Deutsch übergeben
  const ROOMS_DE = window.T.de.rooms;
  const STATUS_STEP = { new: 0, awaiting_tenant: 0, triaged: 1, awaiting_approval: 1, dispatched: 2, scheduled: 3, done: 4, closed: 4 };
  const VIEWS = ["view-start", "view-what", "view-where", "view-wait", "view-result", "view-rejected", "view-status"];
  const DRAFT_KEY = "schadensmeldung-entwurf";

  const state = { lang: "de", view: "view-start", room: -1, emergency: false, photos: [], busy: false, recognition: null, recording: false, waitTimer: null };

  function t(key) {
    return (window.T[state.lang] ?? window.T.en)[key] ?? window.T.en[key];
  }

  function api(body) {
    return fetch(window.DEMO_API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  }

  // Zeigt eine Ansicht und setzt den Fokus auf ihre Überschrift, damit Screenreader den Wechsel ansagen
  function show(view, focus = true) {
    // Richtung der Bewegung: vorwärts gleitet von rechts herein, zurück von links (bei RTL gespiegelt, siehe style.css)
    const from = VIEWS.indexOf(state.view), to = VIEWS.indexOf(view);
    const stepping = from !== to && from <= 2 && to <= 2;
    $(view).classList.toggle("fwd", stepping && to > from);
    $(view).classList.toggle("back", stepping && to < from);
    state.view = view;
    for (const id of VIEWS) $(id).hidden = id !== view;
    if (view === "view-what") grow();
    const inForm = view === "view-what" || view === "view-where";
    $("form").hidden = !inForm;
    if (inForm) {
      const n = view === "view-what" ? 1 : 2;
      $("step-label").textContent = t("step").replace("{n}", n);
      $("step-bar").style.width = n === 1 ? "50%" : "100%";
      $("em-banner").hidden = !state.emergency;
    }
    window.scrollTo(0, 0);
    if (focus) {
      const heading = [...$(view).querySelectorAll("h1")].find((h) => h.offsetParent !== null);
      heading?.focus({ preventScroll: true });
    }
  }

  // Textfeld wächst mit dem Inhalt, damit nichts im Feld gescrollt werden muss
  function grow() {
    const el = $("text");
    el.style.height = "auto";
    el.style.height = `${Math.min(Math.max(el.scrollHeight + 3, 132), 360)}px`;
  }

  // ------------------------------------------------------------- Entwurf
  // Text und Angaben überleben ein Neuladen; Fotos nicht.
  function saveDraft() {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ text: $("text").value, room: state.room, unit: $("unit").value, name: $("name").value, emergency: state.emergency }));
    } catch { /* Speicher nicht verfügbar: ohne Entwurf weiter */ }
  }
  function loadDraft() {
    try {
      const d = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null");
      if (!d) return false;
      $("text").value = d.text ?? "";
      state.room = Number.isInteger(d.room) ? d.room : -1;
      $("unit").value = d.unit ?? "";
      $("name").value = d.name ?? "";
      state.emergency = d.emergency === true;
      return Boolean(d.text);
    } catch {
      return false;
    }
  }
  function clearDraft() {
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* nichts zu tun */ }
  }

  // ---------------------------------------------------------------- Sprache
  function applyLanguage() {
    document.documentElement.lang = window.T[state.lang] ? state.lang : "en";
    // Schreibrichtung: nur wenn die Oberfläche wirklich in dieser Sprache erscheint
    document.documentElement.dir = window.T[state.lang] && (window.RTL ?? []).includes(state.lang) ? "rtl" : "ltr";
    for (const el of document.querySelectorAll("[data-t]")) el.textContent = t(el.dataset.t);
    $("mic-label").textContent = state.recording ? t("stop") : t("speak");
    renderRooms();
    renderPhotos();
    if (state.view === "view-what" || state.view === "view-where") show(state.view, false);
    if (state.view === "view-status") renderStatus(state.status);
  }

  function initLanguage() {
    const select = $("lang");
    for (const l of window.LANGS) select.add(new Option(l.name, l.code));
    const wanted = (params.get("lang") || navigator.language || "de").slice(0, 2).toLowerCase();
    state.lang = window.LANGS.some((l) => l.code === wanted) ? wanted : "de";
    select.value = state.lang;
    select.addEventListener("change", () => {
      state.lang = select.value;
      stopRecording();
      applyLanguage();
    });
  }

  // ------------------------------------------------------------------ Raum
  function renderRooms() {
    const box = $("rooms");
    const focused = [...box.children].indexOf(document.activeElement);
    box.replaceChildren();
    t("rooms").forEach((label, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = label;
      b.setAttribute("aria-pressed", String(state.room === i));
      b.addEventListener("click", () => {
        state.room = state.room === i ? -1 : i;
        renderRooms();
        saveDraft();
      });
      box.append(b);
    });
    if (focused >= 0) box.children[focused]?.focus();
  }

  // ----------------------------------------------------------------- Fotos
  // Verkleinert im Browser auf höchstens 1568 px Kantenlänge und gibt JPEG als Base64 zurück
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
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("unreadable"));
      };
      img.src = url;
    });
  }

  function renderPhotos() {
    const box = $("thumbs");
    for (const el of box.querySelectorAll(".thumb")) el.remove();
    state.photos.forEach((p, i) => {
      const wrap = document.createElement("div");
      wrap.className = "thumb";
      const img = document.createElement("img");
      img.src = p.preview;
      img.alt = `${t("photos")} ${i + 1}`;
      const del = document.createElement("button");
      del.type = "button";
      del.textContent = "×";
      del.setAttribute("aria-label", `${t("photos")} ${i + 1} ×`);
      del.addEventListener("click", () => {
        state.photos.splice(i, 1);
        renderPhotos();
        $("addphoto").focus();
      });
      wrap.append(img, del);
      box.insertBefore(wrap, $("addphoto"));
    });
    $("photo-count").textContent = String(state.photos.length);
    $("addphoto").hidden = state.photos.length >= 3;
  }

  async function addFiles(files) {
    let unreadable = false;
    for (const file of files) {
      if (state.photos.length >= 3) break;
      try {
        state.photos.push(await shrink(file));
      } catch {
        unreadable = true;
      }
    }
    renderPhotos();
    $("text-error").textContent = unreadable ? t("errPhoto") : t("textMissing");
    $("text-error").hidden = !unreadable;
  }

  // --------------------------------------------------------- Spracheingabe
  function initSpeech() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return; // Browser ohne Spracherkennung: Knopf bleibt verborgen
    $("mic").hidden = false;
    $("mic").addEventListener("click", () => (state.recording ? stopRecording() : startRecording(Recognition)));
  }

  function startRecording(Recognition) {
    const rec = new Recognition();
    rec.lang = window.LANGS.find((l) => l.code === state.lang)?.speech ?? "de-DE";
    rec.continuous = true;
    rec.interimResults = true;
    const before = $("text").value.trim();
    rec.onresult = (event) => {
      let said = "";
      for (const result of event.results) said += result[0].transcript;
      $("text").value = (before ? before + " " : "") + said.trim();
      grow();
      saveDraft();
    };
    rec.onend = () => setRecording(false);
    rec.onerror = () => setRecording(false);
    state.recognition = rec;
    try {
      rec.start();
      setRecording(true);
    } catch {
      setRecording(false);
    }
  }

  function stopRecording() {
    state.recognition?.stop();
    setRecording(false);
  }

  function setRecording(on) {
    state.recording = on;
    $("mic").classList.toggle("rec", on);
    $("mic").classList.toggle("ghost", !on);
    $("mic").setAttribute("aria-pressed", String(on));
    $("mic-label").textContent = on ? t("stop") : t("speak");
  }

  // ---------------------------------------------------------------- Schritte
  function setEmergency(on) {
    state.emergency = on;
    $("em-banner").hidden = !on;
    saveDraft();
  }

  function toWhere() {
    stopRecording();
    const ok = $("text").value.trim().length >= 3;
    $("text-error").textContent = t("textMissing");
    $("text-error").hidden = ok;
    $("text").setAttribute("aria-invalid", String(!ok));
    if (!ok) return $("text").focus();
    show("view-where");
  }

  // Wartezeit: Zwischentexte und ein Balken, der sich dem Ende nähert, ohne es vorwegzunehmen
  function startWaiting() {
    show("view-wait");
    const texts = t("prog");
    const started = Date.now();
    const tick = () => {
      const s = (Date.now() - started) / 1000;
      $("wait-text").textContent = texts[s < 1.5 ? 0 : s < 4 ? 1 : s < 8 ? 2 : 3];
      $("wait-bar").style.width = `${Math.round(6 + 88 * (1 - Math.exp(-s / 4)))}%`;
    };
    tick();
    state.waitTimer = setInterval(tick, 400);
  }
  function stopWaiting() {
    clearInterval(state.waitTimer);
    $("wait-bar").style.width = "100%";
  }

  function fail(message) {
    show("view-where", false);
    $("form-error").textContent = message;
    $("form-error").hidden = false;
    $("send").focus();
  }

  async function submit(event) {
    event.preventDefault();
    if (state.busy) return;
    if (state.view === "view-what") return toWhere();
    $("form-error").hidden = true;
    state.busy = true;
    startWaiting();
    try {
      const response = await api({
        action: "intake",
        text: $("text").value.trim(),
        room: state.room >= 0 ? ROOMS_DE[state.room] : "",
        unit_label: $("unit").value || null,
        reporter_name: $("name").value.trim() || null,
        emergency_hint: state.emergency,
        channel: params.get("c") === "qr" ? "qr" : "widget",
        photos: state.photos.map((p) => ({ data: p.data })),
      });
      const data = await response.json();
      stopWaiting();
      if (response.status === 429) return fail(t("errRate"));
      if (!response.ok) return fail(t("errNet"));
      if (data.accepted === false) {
        $("rejected-text").textContent = data.message || "";
        return show("view-rejected");
      }
      clearDraft();
      renderResult(data);
    } catch {
      stopWaiting();
      fail(t("errNet"));
    } finally {
      state.busy = false;
    }
  }

  function renderResult(data) {
    $("result-emergency").hidden = !data.is_emergency;
    $("result-normal").hidden = data.is_emergency;
    const list = $("safety");
    list.replaceChildren();
    for (const step of data.safety_steps ?? []) {
      const li = document.createElement("li");
      li.textContent = step;
      list.append(li);
    }
    list.parentElement.hidden = !(data.safety_steps ?? []).length;
    $("em-steps").hidden = !data.is_emergency;
    $("confirmation").textContent = data.confirmation ?? "";
    $("confirmation").hidden = !data.confirmation;
    $("number").textContent = data.number;
    $("tip").textContent = data.self_help_tip ?? "";
    $("tip-box").hidden = !data.self_help_tip || data.is_emergency;
    $("german").textContent = data.german_text ?? "";
    $("german-box").hidden = !data.german_text;
    $("ai-missing").hidden = data.ai_available !== false;
    $("status-link").href = `?t=${encodeURIComponent(data.token)}&lang=${state.lang}`;
    show("view-result");
  }

  function resetForm() {
    $("form").reset();
    state.room = -1;
    state.emergency = false;
    state.photos = [];
    $("text-error").hidden = true;
    $("form-error").hidden = true;
    clearDraft();
    renderRooms();
    renderPhotos();
    show("view-start");
  }

  // ---------------------------------------------------------------- Status
  function renderStatus(status) {
    if (!status) return;
    $("st-number").textContent = status.number;
    $("st-title").textContent = status.title ?? "";
    const cancelled = status.status === "cancelled";
    $("st-cancelled").hidden = !cancelled;
    $("st-steps").hidden = cancelled;
    // Rückfrage der Verwaltung: offene Frage mit Antwortfeld, sonst der bisherige Austausch
    const waiting = status.status === "awaiting_tenant";
    const bubbles = (status.messages ?? []).map((m) => {
      const b = document.createElement("div");
      b.className = m.direction === "out" ? "msg them" : "msg me";
      const who = document.createElement("small");
      who.textContent = m.direction === "out" ? t("admin") : t("you");
      const text = document.createElement("span");
      text.dir = "auto"; // Nachricht kann in einer anderen Schrift sein als die Oberfläche
      text.textContent = m.text;
      b.append(who, text);
      return b;
    });
    $("st-question").hidden = !waiting;
    $("st-history").hidden = waiting || bubbles.length === 0;
    (waiting ? $("st-thread") : $("st-history")).replaceChildren(...bubbles);
    (waiting ? $("st-history") : $("st-thread")).replaceChildren();
    const reached = STATUS_STEP[status.status] ?? 0;
    const box = $("st-steps");
    box.replaceChildren();
    t("steps").forEach((label, i) => {
      const row = document.createElement("div");
      row.className = "step" + (i <= reached ? " done" : "");
      if (i === reached) row.setAttribute("aria-current", "step");
      const dot = document.createElement("span");
      dot.className = "dot";
      dot.setAttribute("aria-hidden", "true");
      const text = document.createElement("span");
      let detail = "";
      if (i === 2 && status.contractor && reached >= 2) detail = status.contractor;
      if (i === 3 && status.scheduled_start && reached >= 3) {
        const start = new Date(status.scheduled_start), end = new Date(status.scheduled_end);
        const locale = state.lang === "sr" ? "sr-Latn" : state.lang; // Serbisch hier in lateinischer Schrift
        const hm = (d) => d.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
        detail = `${start.toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short" })}, ${hm(start)}–${hm(end)}`;
      }
      text.textContent = detail ? `${label}: ${detail}` : label;
      row.append(dot, text);
      box.append(row);
    });
  }

  async function sendReply(event) {
    event.preventDefault();
    const field = $("st-answer");
    const text = field.value.trim();
    $("st-reply-error").hidden = true;
    if (text.length < 2) return field.focus();
    $("st-send").disabled = true;
    try {
      const response = await api({ action: "reply", token: params.get("t"), text });
      if (!response.ok && response.status !== 409) throw new Error("failed");
      field.value = "";
      await loadStatus(false);
      $("st-thanks").hidden = response.status === 409;
      $("st-thanks").focus?.();
    } catch {
      $("st-reply-error").textContent = t("errNet");
      $("st-reply-error").hidden = false;
    } finally {
      $("st-send").disabled = false;
    }
  }

  async function loadStatus(focus = true) {
    if (state.view !== "view-status") show("view-status", focus);
    $("st-error").hidden = true;
    $("st-thanks").hidden = true;
    try {
      const response = await api({ action: "status", token: params.get("t") });
      if (!response.ok) throw new Error("missing");
      state.status = await response.json();
      renderStatus(state.status);
    } catch {
      $("st-steps").replaceChildren();
      $("st-question").hidden = true;
      $("st-history").hidden = true;
      $("st-error").hidden = false;
    }
  }

  // ------------------------------------------------------------------ Start
  initLanguage();
  const hasDraft = loadDraft();
  applyLanguage();
  initSpeech();
  $("start").addEventListener("click", () => { setEmergency(false); show("view-what"); });
  $("start-emergency").addEventListener("click", () => { setEmergency(true); show("view-what"); });
  $("em-undo").addEventListener("click", () => setEmergency(false));
  $("what-back").addEventListener("click", () => { stopRecording(); show("view-start"); });
  $("what-next").addEventListener("click", toWhere);
  $("where-back").addEventListener("click", () => show("view-what"));
  for (const id of ["text", "name"]) $(id).addEventListener("input", saveDraft);
  $("unit").addEventListener("change", saveDraft);
  $("text").addEventListener("input", () => { grow(); $("text-error").hidden = true; $("text").removeAttribute("aria-invalid"); });
  $("file").addEventListener("change", (e) => {
    addFiles([...e.target.files]);
    e.target.value = "";
  });
  $("addphoto").addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      $("file").click();
    }
  });
  $("form").addEventListener("submit", submit);
  $("again").addEventListener("click", resetForm);
  $("back").addEventListener("click", () => show("view-what"));
  $("st-refresh").addEventListener("click", () => loadStatus(false));
  $("st-reply").addEventListener("submit", sendReply);
  if (params.get("t")) loadStatus();
  else if (hasDraft) show("view-what", false); // angefangene Meldung fortsetzen
})();
