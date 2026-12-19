(() => {
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  // Räume werden der Verwaltung immer auf Deutsch übergeben
  const ROOMS_DE = window.T.de.rooms;
  const STATUS_STEP = { new: 0, awaiting_tenant: 0, triaged: 1, awaiting_approval: 1, dispatched: 2, scheduled: 3, done: 4, closed: 4 };

  const state = { lang: "de", room: -1, emergency: false, photos: [], busy: false, recognition: null, recording: false };

  function t(key) {
    return (window.T[state.lang] ?? window.T.en)[key] ?? window.T.en[key];
  }

  function api(body) {
    return fetch(window.DEMO_API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  }

  function show(view) {
    for (const id of ["view-form", "view-result", "view-rejected", "view-status"]) $(id).hidden = id !== view;
    window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------- Sprache
  function applyLanguage() {
    document.documentElement.lang = window.T[state.lang] ? state.lang : "en";
    for (const el of document.querySelectorAll("[data-t]")) el.textContent = t(el.dataset.t);
    $("text").placeholder = "";
    $("mic-label").textContent = state.recording ? t("stop") : t("speak");
    renderRooms();
    if (!$("view-status").hidden) renderStatus(state.status);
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
      });
      box.append(b);
    });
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
      });
      wrap.append(img, del);
      box.insertBefore(wrap, $("addphoto"));
    });
    $("photo-count").textContent = String(state.photos.length);
    $("addphoto").hidden = state.photos.length >= 3;
  }

  async function addFiles(files) {
    for (const file of files) {
      if (state.photos.length >= 3) break;
      try {
        state.photos.push(await shrink(file));
      } catch {
        fail(t("errPhoto"));
      }
    }
    renderPhotos();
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
    $("mic-label").textContent = on ? t("stop") : t("speak");
  }

  // ---------------------------------------------------------------- Senden
  function fail(message) {
    $("form-error").textContent = message;
    $("form-error").hidden = false;
  }

  function setBusy(on) {
    state.busy = on;
    $("send").disabled = on;
    $("send-label").textContent = on ? t("sending") : t("send");
    $("send").querySelector(".spinner")?.remove();
    if (on) {
      const s = document.createElement("span");
      s.className = "spinner";
      $("send").prepend(s);
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (state.busy) return;
    stopRecording();
    $("form-error").hidden = true;
    const text = $("text").value.trim();
    $("text-error").hidden = text.length >= 3;
    if (text.length < 3) {
      $("text").focus();
      return;
    }
    setBusy(true);
    try {
      const response = await api({
        action: "intake",
        text,
        room: state.room >= 0 ? ROOMS_DE[state.room] : "",
        unit_label: $("unit").value || null,
        reporter_name: $("name").value.trim() || null,
        emergency_hint: state.emergency,
        channel: params.get("c") === "qr" ? "qr" : "widget",
        photos: state.photos.map((p) => ({ data: p.data })),
      });
      const data = await response.json();
      if (response.status === 429) return fail(t("errRate"));
      if (!response.ok) return fail(t("errNet"));
      if (data.accepted === false) {
        $("rejected-text").textContent = data.message || "";
        return show("view-rejected");
      }
      renderResult(data);
    } catch {
      fail(t("errNet"));
    } finally {
      setBusy(false);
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
    $("emergency").setAttribute("aria-pressed", "false");
    $("text-error").hidden = true;
    $("form-error").hidden = true;
    renderRooms();
    renderPhotos();
    show("view-form");
  }

  // ---------------------------------------------------------------- Status
  function renderStatus(status) {
    if (!status) return;
    $("st-number").textContent = status.number;
    $("st-title").textContent = status.title ?? "";
    const reached = STATUS_STEP[status.status] ?? 0;
    const box = $("st-steps");
    box.replaceChildren();
    t("steps").forEach((label, i) => {
      const row = document.createElement("div");
      row.className = "step" + (i <= reached ? " done" : "");
      const dot = document.createElement("span");
      dot.className = "dot";
      dot.setAttribute("aria-hidden", "true");
      const text = document.createElement("span");
      text.textContent = i === 2 && status.contractor && reached >= 2 ? `${label}: ${status.contractor}` : label;
      row.append(dot, text);
      box.append(row);
    });
  }

  async function loadStatus() {
    show("view-status");
    $("st-error").hidden = true;
    try {
      const response = await api({ action: "status", token: params.get("t") });
      if (!response.ok) throw new Error("missing");
      state.status = await response.json();
      renderStatus(state.status);
    } catch {
      $("st-steps").replaceChildren();
      $("st-error").hidden = false;
    }
  }

  // ------------------------------------------------------------------ Start
  initLanguage();
  applyLanguage();
  renderPhotos();
  initSpeech();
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
  $("emergency").addEventListener("click", () => {
    state.emergency = !state.emergency;
    $("emergency").setAttribute("aria-pressed", String(state.emergency));
  });
  $("form").addEventListener("submit", submit);
  $("again").addEventListener("click", resetForm);
  $("back").addEventListener("click", () => show("view-form"));
  $("st-refresh").addEventListener("click", loadStatus);
  if (params.get("t")) loadStatus();
})();
