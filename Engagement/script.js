(() => {
  const STORAGE_KEY = "engagement_invitation_template_v2";
  const baseConfig = Object.assign(
    {
      brideName: "Meghana Suthraye",
      groomName: "Mohan Tadiparthi",
      date: "Saturday, 2nd January 2027",
      countdownDate: "2027-01-02",
      time: "11:30 AM Onwards",
      venueName: "KGF Convention Hall",
      venueAddress: "Hyderabad",
      mapUrl: "https://maps.app.goo.gl/3nd58kuFUKPZwA8P6",
      bridePhoto: "images/bride.jpg",
      groomPhoto: "images/groom.jpg",
      couplePhoto: "images/couple.jpg",
      bgBlurPx: 4,
      subtitle: "Together with their families",
      title: "Are Getting Engaged",
      message:
        "With joyful hearts, we invite you to celebrate the beginning of our forever with love, laughter, and blessings.",
      rsvpNote: "Kindly bless us with your presence",
      postcardLabel: "Engagement Invitation"
    },
    window.INVITATION_CONFIG || {}
  );

  const bgSplitLayer = document.getElementById("bgSplitLayer");
  const bgCoupleLayer = document.getElementById("bgCoupleLayer");
  const brideBgImg = document.getElementById("brideBgImg");
  const groomBgImg = document.getElementById("groomBgImg");
  const coupleBgImg = document.getElementById("coupleBgImg");
  const petalLayer = document.getElementById("petalLayer");

  const postcardStage = document.getElementById("postcardStage");
  const postcardWrapper = document.getElementById("postcardWrapper");
  const invitationStage = document.getElementById("invitationStage");
  const replayBtn = document.getElementById("replayBtn");
  const mapLink = document.getElementById("mapLink");
  const countdownBadge = document.getElementById("countdownBadge");

  const editorDrawer = document.getElementById("editorDrawer");
  const openEditorBtn = document.getElementById("openEditorBtn");
  const closeEditorBtn = document.getElementById("closeEditorBtn");
  const templateForm = document.getElementById("templateForm");
  const inputBlur = document.getElementById("inputBlur");
  const blurRangeLabel = document.getElementById("blurRangeLabel");
  const copyConfigBtn = document.getElementById("copyConfigBtn");
  const resetTemplateBtn = document.getElementById("resetTemplateBtn");
  const editorFeedback = document.getElementById("editorFeedback");

  let isAnimating = false;
  let timers = [];

  // Initialize subtle floating pastel petals
  function initPetals() {
    if (!petalLayer) return;
    const colors = ["#f7dce0", "#dcebdc", "#e7dff3", "#fae6d8"];
    for (let i = 0; i < 12; i++) {
      const petal = document.createElement("span");
      petal.className = "petal";
      const size = 8 + (i % 4) * 2;
      petal.style.width = `${size}px`;
      petal.style.height = `${size + 2}px`;
      petal.style.left = `${(i * 9 + 3) % 96}%`;
      petal.style.background = colors[i % colors.length];
      petal.style.animationDuration = `${11 + (i % 5) * 2.5}s`;
      petal.style.animationDelay = `${-(i * 1.7)}s`;
      petalLayer.appendChild(petal);
    }
  }

  function loadDraft() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...baseConfig };
      return Object.assign({ ...baseConfig }, JSON.parse(raw));
    } catch {
      return { ...baseConfig };
    }
  }

  let currentData = loadDraft();

  function updateCountdown(targetDateStr) {
    if (!targetDateStr) {
      countdownBadge.hidden = true;
      return;
    }
    const target = new Date(`${targetDateStr}T00:00:00`);
    if (Number.isNaN(target.getTime())) {
      countdownBadge.hidden = true;
      return;
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((target - today) / (1000 * 60 * 60 * 24));
    if (diffDays > 0) {
      countdownBadge.textContent = `${diffDays} day${diffDays === 1 ? "" : "s"} to go`;
    } else if (diffDays === 0) {
      countdownBadge.textContent = "Today is the big day!";
    } else {
      countdownBadge.textContent = "Happily Engaged";
    }
    countdownBadge.hidden = false;
  }

  function applyBlur(pxValue) {
    const num = Number.isFinite(Number(pxValue)) ? Number(pxValue) : 4;
    const clamped = Math.max(0, Math.min(10, num));
    document.documentElement.style.setProperty("--bg-blur", `${clamped}px`);
    if (blurRangeLabel) {
      blurRangeLabel.textContent = `${clamped}px`;
    }
  }

  function renderInvitation(data) {
    document.querySelectorAll("[data-field]").forEach((el) => {
      const key = el.getAttribute("data-field");
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        el.textContent = data[key] || "";
      }
    });

    if (data.brideName && data.groomName) {
      document.title = `${data.brideName} & ${data.groomName} — Engagement Invitation`;
    } else {
      document.title = "Engagement Invitation";
    }

    if (data.bridePhoto) brideBgImg.src = data.bridePhoto;
    if (data.groomPhoto) groomBgImg.src = data.groomPhoto;
    if (data.couplePhoto) coupleBgImg.src = data.couplePhoto;

    applyBlur(data.bgBlurPx);
    updateCountdown(data.countdownDate);

    const trimmedMap = (data.mapUrl || "").trim();
    if (trimmedMap && /^https?:\/\//i.test(trimmedMap)) {
      mapLink.href = trimmedMap;
      mapLink.hidden = false;
    } else {
      mapLink.hidden = true;
      mapLink.removeAttribute("href");
    }
  }

  function populateForm(data) {
    Array.from(templateForm.elements).forEach((field) => {
      if (field.name && Object.prototype.hasOwnProperty.call(data, field.name)) {
        field.value = data[field.name] !== undefined ? data[field.name] : "";
      }
    });
    if (blurRangeLabel) {
      const blurVal = data.bgBlurPx !== undefined ? data.bgBlurPx : 4;
      blurRangeLabel.textContent = `${blurVal}px`;
    }
  }

  function clearScheduledTimers() {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
  }

  function startInvitation() {
    if (isAnimating || invitationStage.classList.contains("is-visible")) return;
    isAnimating = true;
    clearScheduledTimers();

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const uniteDuration = prefersReducedMotion ? 80 : 900;
    const openDuration = prefersReducedMotion ? 140 : 1350;

    // 1. Rings glide together & single photos subtly merge inward
    postcardWrapper.classList.add("is-uniting");
    bgSplitLayer.classList.add("is-merging");

    // 2. Postcard opens and background crossfades to couple photo
    timers.push(
      setTimeout(() => {
        postcardWrapper.classList.add("is-opening");
        bgSplitLayer.classList.add("is-faded");
        bgCoupleLayer.classList.add("is-active");
      }, uniteDuration)
    );

    // 3. Reveal single-page engagement invitation
    timers.push(
      setTimeout(() => {
        postcardStage.classList.add("is-hidden");
        postcardStage.setAttribute("aria-hidden", "true");

        invitationStage.classList.add("is-visible");
        invitationStage.setAttribute("aria-hidden", "false");
        isAnimating = false;
      }, openDuration)
    );
  }

  function replayPostcard() {
    clearScheduledTimers();
    isAnimating = false;

    invitationStage.classList.remove("is-visible");
    invitationStage.setAttribute("aria-hidden", "true");

    bgCoupleLayer.classList.remove("is-active");
    bgSplitLayer.classList.remove("is-faded", "is-merging");

    postcardWrapper.classList.remove("is-uniting", "is-opening");
    postcardStage.classList.remove("is-hidden");
    postcardStage.setAttribute("aria-hidden", "false");
    postcardWrapper.focus();
  }

  function openEditor() {
    populateForm(currentData);
    editorFeedback.textContent = "";
    editorDrawer.classList.add("is-open");
    editorDrawer.setAttribute("aria-hidden", "false");
  }

  function closeEditor() {
    editorDrawer.classList.remove("is-open");
    editorDrawer.setAttribute("aria-hidden", "true");
  }

  function collectFormUpdates() {
    const formData = new FormData(templateForm);
    const updated = { ...currentData };
    for (const [key, value] of formData.entries()) {
      if (key === "bgBlurPx") {
        updated[key] = Number(value);
      } else {
        updated[key] = typeof value === "string" ? value.trim() : value;
      }
    }
    return updated;
  }

  function formatConfigFile(data) {
    const clean = {
      brideName: data.brideName,
      groomName: data.groomName,
      date: data.date,
      countdownDate: data.countdownDate,
      time: data.time,
      venueName: data.venueName,
      venueAddress: data.venueAddress,
      mapUrl: data.mapUrl,
      bridePhoto: data.bridePhoto,
      groomPhoto: data.groomPhoto,
      couplePhoto: data.couplePhoto,
      bgBlurPx: data.bgBlurPx,
      subtitle: data.subtitle,
      title: data.title,
      message: data.message,
      rsvpNote: data.rsvpNote,
      postcardLabel: data.postcardLabel
    };
    return (
      "/**\n" +
      " * ============================================================================\n" +
      " * ENGAGEMENT INVITATION - EDITABLE TEMPLATE\n" +
      " * ============================================================================\n" +
      " */\n" +
      "window.INVITATION_CONFIG = " +
      JSON.stringify(clean, null, 2) +
      ";\n"
    );
  }

  // Event Listeners
  postcardWrapper.addEventListener("click", startInvitation);
  postcardWrapper.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      startInvitation();
    }
  });

  replayBtn.addEventListener("click", replayPostcard);
  openEditorBtn.addEventListener("click", openEditor);
  closeEditorBtn.addEventListener("click", closeEditor);

  editorDrawer.addEventListener("click", (event) => {
    if (event.target === editorDrawer) {
      closeEditor();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && editorDrawer.classList.contains("is-open")) {
      closeEditor();
    }
  });

  if (inputBlur) {
    inputBlur.addEventListener("input", () => {
      applyBlur(inputBlur.value);
    });
  }

  templateForm.addEventListener("submit", (event) => {
    event.preventDefault();
    currentData = collectFormUpdates();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentData));
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
    renderInvitation(currentData);
    editorFeedback.textContent = "Preview updated!";
  });

  copyConfigBtn.addEventListener("click", async () => {
    const updated = collectFormUpdates();
    const output = formatConfigFile(updated);
    try {
      await navigator.clipboard.writeText(output);
      editorFeedback.textContent = "Copied config.js to clipboard!";
    } catch {
      editorFeedback.textContent = "Clipboard unavailable — edit config.js directly.";
    }
  });

  resetTemplateBtn.addEventListener("click", () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    currentData = { ...baseConfig };
    populateForm(currentData);
    renderInvitation(currentData);
    editorFeedback.textContent = "Reset to config.js defaults.";
  });

  // Initial Setup
  initPetals();
  renderInvitation(currentData);
})();
