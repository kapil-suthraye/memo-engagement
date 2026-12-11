(() => {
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
      postcardLabel: "Engagement Invitation",
      music: {
        enabled: true,
        src: "audio/until-i-found-you.mp3",
        volume: 0.62,
        fadeInSeconds: 1.5,
        startOffsetSeconds: 0,
        loopCrossfadeSeconds: 1.6
      }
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
  const scratchCanvas = document.getElementById("scratchCanvas");
  const scratchBrideM = document.getElementById("scratchBrideM");
  const scratchGroomM = document.getElementById("scratchGroomM");
  const postcardHintText = document.getElementById("postcardHintText");
  const flyingBrideM = document.getElementById("flyingBrideM");
  const flyingGroomM = document.getElementById("flyingGroomM");
  const flyingRings = document.getElementById("flyingRings");
  const ringLeftEl = document.querySelector(".ring--left");
  const ringRightEl = document.querySelector(".ring--right");
  const unitedRingsEmblem = document.getElementById("unitedRingsEmblem");
  const invitationStage = document.getElementById("invitationStage");
  const coupleHeading = document.getElementById("coupleHeading");
  const replayBtn = document.getElementById("replayBtn");
  const musicToggleBtn = document.getElementById("musicToggleBtn");
  const musicToggleLabel = document.getElementById("musicToggleLabel");
  const bgMusicAudio = document.getElementById("bgMusicAudio");
  const mapLink = document.getElementById("mapLink");
  const countdownGrid = document.getElementById("countdownGrid");
  const cdDays = document.getElementById("cdDays");
  const cdHours = document.getElementById("cdHours");
  const cdMinutes = document.getElementById("cdMinutes");
  const cdSeconds = document.getElementById("cdSeconds");
  const countdownBadge = document.getElementById("countdownBadge");
  const detailsGrid = document.querySelector(".details-grid");
  const dateBox = document.querySelector(".detail-date");
  const calendarAction = document.getElementById("calendarAction");
  const calendarBtn = document.getElementById("calendarBtn");
  const calendarMenu = document.getElementById("calendarMenu");
  const googleCalLink = document.getElementById("googleCalLink");
  const downloadIcsBtn = document.getElementById("downloadIcsBtn");

  let isAnimating = false;
  let isScratched = false;
  let isDrawing = false;
  let lastPointer = null;
  let lastCheckTime = 0;
  let activeFlightAnimations = [];
  let timers = [];
  let countdownInterval = null;
  let calendarEvent = null;
  let temporalPolyfillAttempted = false;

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

  function ensureTemporalPolyfill(onReady) {
    if (typeof Temporal !== "undefined" || temporalPolyfillAttempted) return;
    temporalPolyfillAttempted = true;
    import("https://esm.sh/temporal-polyfill")
      .then((mod) => {
        if (typeof Temporal === "undefined" && mod && mod.Temporal) {
          globalThis.Temporal = mod.Temporal;
          if (typeof onReady === "function") onReady();
        }
      })
      .catch(() => {
        // Offline or blocked CDN: fallback math remains active
      });
  }

  function getRemainingBreakdown(targetDateStr, timeStr) {
    const dateMatch = (targetDateStr || "").trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!dateMatch) return null;

    const { hours, minutes } = parseTime24(timeStr);
    const timeZone = "Asia/Kolkata";

    if (typeof Temporal !== "undefined" && Temporal.Now && Temporal.PlainDate) {
      const now = Temporal.Now.zonedDateTimeISO(timeZone);
      const plainTime = `${pad2(hours)}:${pad2(minutes)}:00`;
      const target = Temporal.PlainDate.from(dateMatch[0]).toZonedDateTime({
        timeZone,
        plainTime
      });
      const diff = now.until(target, {
        largestUnit: "day",
        smallestUnit: "second",
        roundingMode: "trunc"
      });
      if (diff.sign > 0) {
        return {
          status: "counting",
          days: diff.days,
          hours: diff.hours,
          minutes: diff.minutes,
          seconds: diff.seconds
        };
      }
      const sameDay = Temporal.PlainDate.compare(now.toPlainDate(), target.toPlainDate()) === 0;
      return { status: sameDay ? "today" : "past" };
    }

    // Fallback when Temporal is unavailable (IST is fixed UTC+05:30)
    const istOffsetMs = (5 * 60 + 30) * 60 * 1000;
    const year = Number(dateMatch[1]);
    const month = Number(dateMatch[2]);
    const day = Number(dateMatch[3]);
    const targetMs = Date.UTC(year, month - 1, day, hours, minutes, 0) - istOffsetMs;
    const nowMs = Date.now();
    const diffMs = targetMs - nowMs;

    if (diffMs > 0) {
      const totalSeconds = Math.floor(diffMs / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const remHours = Math.floor((totalSeconds % 86400) / 3600);
      const remMinutes = Math.floor((totalSeconds % 3600) / 60);
      const remSeconds = totalSeconds % 60;
      return {
        status: "counting",
        days,
        hours: remHours,
        minutes: remMinutes,
        seconds: remSeconds
      };
    }

    const nowIst = new Date(nowMs + istOffsetMs);
    const sameDay =
      nowIst.getUTCFullYear() === year &&
      nowIst.getUTCMonth() + 1 === month &&
      nowIst.getUTCDate() === day;
    return { status: sameDay ? "today" : "past" };
  }

  function renderCountdownTick(targetDateStr, timeStr) {
    const result = getRemainingBreakdown(targetDateStr, timeStr);
    if (!result) {
      if (countdownGrid) countdownGrid.hidden = true;
      countdownBadge.hidden = true;
      return false;
    }

    if (result.status === "counting") {
      if (countdownGrid) {
        cdDays.textContent = pad2(result.days);
        cdHours.textContent = pad2(result.hours);
        cdMinutes.textContent = pad2(result.minutes);
        cdSeconds.textContent = pad2(result.seconds);
        countdownGrid.hidden = false;
      }
      countdownBadge.hidden = true;
      return true;
    }

    if (countdownGrid) countdownGrid.hidden = true;
    countdownBadge.textContent =
      result.status === "today" ? "Today is the big day!" : "Happily Engaged";
    countdownBadge.hidden = false;
    return false;
  }

  function updateCountdown(targetDateStr, timeStr) {
    if (countdownInterval) {
      clearInterval(countdownInterval);
      countdownInterval = null;
    }
    const isActive = renderCountdownTick(targetDateStr, timeStr);
    if (isActive) {
      ensureTemporalPolyfill(() => renderCountdownTick(targetDateStr, timeStr));
      countdownInterval = setInterval(() => {
        const keepRunning = renderCountdownTick(targetDateStr, timeStr);
        if (!keepRunning && countdownInterval) {
          clearInterval(countdownInterval);
          countdownInterval = null;
        }
      }, 1000);
    }
  }

  function applyBlur(pxValue) {
    const num = Number.isFinite(Number(pxValue)) ? Number(pxValue) : 4;
    const clamped = Math.max(0, Math.min(10, num));
    document.documentElement.style.setProperty("--bg-blur", `${clamped}px`);
  }

  function alignSinglePhoto(imgEl, natW, natH, focalX, focalY, zoom, targetX, targetY) {
    const panel = imgEl ? imgEl.parentElement : null;
    if (!panel) return;
    const rect = panel.getBoundingClientRect();
    const panelW = rect.width;
    const panelH = rect.height;
    if (panelW <= 0 || panelH <= 0 || natW <= 0 || natH <= 0) return;

    const cover = Math.max(panelW / natW, panelH / natH);
    const dispW = natW * cover * zoom;
    const dispH = natH * cover * zoom;
    const rawLeft = targetX * panelW - focalX * dispW;
    const rawTop = targetY * panelH - focalY * dispH;
    const left = Math.max(panelW - dispW, Math.min(0, rawLeft));
    const top = Math.max(panelH - dispH, Math.min(0, rawTop));

    imgEl.style.inset = "auto";
    imgEl.style.objectFit = "fill";
    imgEl.style.width = `${dispW}px`;
    imgEl.style.height = `${dispH}px`;
    imgEl.style.left = `${left}px`;
    imgEl.style.top = `${top}px`;
  }

  function alignSplitFaces() {
    if (!brideBgImg || !groomBgImg) return;
    const bridePanel = brideBgImg.parentElement;
    const groomPanel = groomBgImg.parentElement;
    if (!bridePanel || !groomPanel) return;

    const bRect = bridePanel.getBoundingClientRect();
    const gRect = groomPanel.getBoundingClientRect();
    if (bRect.width <= 0 || bRect.height <= 0 || gRect.width <= 0 || gRect.height <= 0) return;

    const bNatW = brideBgImg.naturalWidth || 571;
    const bNatH = brideBgImg.naturalHeight || 1024;
    const gNatW = groomBgImg.naturalWidth || 764;
    const gNatH = groomBgImg.naturalHeight || 1024;

    const brideFocalX = 0.47;
    const brideFocalY = 0.35;
    const brideHeadFrac = 0.08;

    const groomFocalX = 0.49;
    const groomFocalY = 0.455;
    const groomHeadFrac = 0.13;

    const targetEyeY = 0.30;
    const minGroomZoom = Math.max(1.27, (1 - targetEyeY) / (1 - groomFocalY));
    const groomZoom = minGroomZoom;

    const bCover = Math.max(bRect.width / bNatW, bRect.height / bNatH);
    const gCover = Math.max(gRect.width / gNatW, gRect.height / gNatH);
    const groomHeadPx = groomHeadFrac * gNatH * gCover * groomZoom;
    const brideZoom = Math.min(2.8, groomHeadPx / (brideHeadFrac * bNatH * bCover));

    alignSinglePhoto(brideBgImg, bNatW, bNatH, brideFocalX, brideFocalY, brideZoom, 0.50, targetEyeY);
    alignSinglePhoto(groomBgImg, gNatW, gNatH, groomFocalX, groomFocalY, groomZoom, 0.50, targetEyeY);
  }

  function createNameMarkup(fullName, roleClass) {
    const wrapper = document.createElement("span");
    wrapper.className = "couple-name";
    if (!fullName) return wrapper;
    const initial = document.createElement("span");
    initial.className = `name-initial ${roleClass}`;
    initial.textContent = fullName[0];
    const rest = document.createElement("span");
    rest.className = "name-rest";
    rest.textContent = fullName.slice(1);
    wrapper.append(initial, rest);
    return wrapper;
  }

  function renderCoupleNames(brideName, groomName) {
    if (!coupleHeading) return;
    const bride = (brideName || "").trim();
    const groom = (groomName || "").trim();
    const brideChar = bride ? bride[0].toUpperCase() : "M";
    const groomChar = groom ? groom[0].toUpperCase() : "M";
    if (scratchBrideM) scratchBrideM.textContent = brideChar;
    if (scratchGroomM) scratchGroomM.textContent = groomChar;
    if (flyingBrideM) flyingBrideM.textContent = brideChar;
    if (flyingGroomM) flyingGroomM.textContent = groomChar;

    coupleHeading.replaceChildren();
    coupleHeading.setAttribute("aria-label", bride && groom ? `${bride} & ${groom}` : "Engagement Invitation");
    coupleHeading.classList.add("inv-names--paired");

    const srText = document.createElement("span");
    srText.className = "visually-hidden";
    srText.textContent = `${bride} & ${groom}`;

    const paired = document.createElement("span");
    paired.className = "paired-names";
    paired.setAttribute("aria-hidden", "true");

    const brideLine = document.createElement("span");
    brideLine.className = "paired-line paired-line--bride";
    const amp = document.createElement("span");
    amp.className = "ampersand";
    amp.textContent = "&";
    brideLine.append(createNameMarkup(bride, "name-initial--bride"), amp);

    const groomLine = document.createElement("span");
    groomLine.className = "paired-line paired-line--groom";
    groomLine.append(createNameMarkup(groom, "name-initial--groom"));

    paired.append(brideLine, groomLine);
    coupleHeading.append(srText, paired);
  }

  function renderInvitation(data) {
    document.querySelectorAll("[data-field]").forEach((el) => {
      const key = el.getAttribute("data-field");
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        el.textContent = data[key] || "";
      }
    });

    renderCoupleNames(data.brideName, data.groomName);

    if (data.brideName && data.groomName) {
      document.title = `${data.brideName} & ${data.groomName} — Engagement Invitation`;
    } else {
      document.title = "Engagement Invitation";
    }

    if (data.bridePhoto) brideBgImg.src = data.bridePhoto;
    if (data.groomPhoto) groomBgImg.src = data.groomPhoto;
    if (data.couplePhoto) coupleBgImg.src = data.couplePhoto;

    alignSplitFaces();
    applyBlur(data.bgBlurPx);
    updateCountdown(data.countdownDate, data.time);
    updateCalendarActions(data);

    const trimmedMap = (data.mapUrl || "").trim();
    if (trimmedMap && /^https?:\/\//i.test(trimmedMap)) {
      mapLink.href = trimmedMap;
      mapLink.hidden = false;
    } else {
      mapLink.hidden = true;
      mapLink.removeAttribute("href");
    }
  }

  function parseTime24(timeStr) {
    const match = (timeStr || "").match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?/i);
    if (!match) return { hours: 11, minutes: 30 };
    let hours = Number(match[1]);
    const minutes = match[2] ? Number(match[2]) : 0;
    const meridiem = match[3] ? match[3].toUpperCase() : "";
    if (meridiem === "PM" && hours < 12) hours += 12;
    if (meridiem === "AM" && hours === 12) hours = 0;
    if (hours > 23 || minutes > 59) return { hours: 11, minutes: 30 };
    return { hours, minutes };
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function formatUtcCompact(date) {
    return (
      `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}` +
      `T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`
    );
  }

  function escapeIcsText(value) {
    return String(value || "")
      .replace(/\\/g, "\\\\")
      .replace(/\r?\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");
  }

  function buildCalendarEvent(data) {
    const dateMatch = (data.countdownDate || "").trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!dateMatch) return null;

    const year = Number(dateMatch[1]);
    const month = Number(dateMatch[2]);
    const day = Number(dateMatch[3]);
    const { hours, minutes } = parseTime24(data.time);
    const timeZone = "Asia/Kolkata";
    const durationHours = 3;

    let startLocalStr;
    let endLocalStr;
    let startUtc;
    let endUtc;

    if (typeof Temporal !== "undefined" && Temporal.ZonedDateTime) {
      const startZdt = Temporal.ZonedDateTime.from(
        `${dateMatch[0]}T${pad2(hours)}:${pad2(minutes)}:00[${timeZone}]`,
        { disambiguation: "compatible" }
      );
      const endZdt = startZdt.add({ hours: durationHours });
      startLocalStr =
        `${startZdt.year}${pad2(startZdt.month)}${pad2(startZdt.day)}` +
        `T${pad2(startZdt.hour)}${pad2(startZdt.minute)}${pad2(startZdt.second)}`;
      endLocalStr =
        `${endZdt.year}${pad2(endZdt.month)}${pad2(endZdt.day)}` +
        `T${pad2(endZdt.hour)}${pad2(endZdt.minute)}${pad2(endZdt.second)}`;
      startUtc = formatUtcCompact(new Date(startZdt.epochMilliseconds));
      endUtc = formatUtcCompact(new Date(endZdt.epochMilliseconds));
    } else {
      // IST is UTC+05:30 with no DST transitions
      const istOffsetMs = (5 * 60 + 30) * 60 * 1000;
      const startMs = Date.UTC(year, month - 1, day, hours, minutes, 0) - istOffsetMs;
      const endMs = startMs + durationHours * 60 * 60 * 1000;
      const startLocal = new Date(startMs + istOffsetMs);
      const endLocal = new Date(endMs + istOffsetMs);
      startLocalStr =
        `${startLocal.getUTCFullYear()}${pad2(startLocal.getUTCMonth() + 1)}${pad2(startLocal.getUTCDate())}` +
        `T${pad2(startLocal.getUTCHours())}${pad2(startLocal.getUTCMinutes())}00`;
      endLocalStr =
        `${endLocal.getUTCFullYear()}${pad2(endLocal.getUTCMonth() + 1)}${pad2(endLocal.getUTCDate())}` +
        `T${pad2(endLocal.getUTCHours())}${pad2(endLocal.getUTCMinutes())}00`;
      startUtc = formatUtcCompact(new Date(startMs));
      endUtc = formatUtcCompact(new Date(endMs));
    }

    const summary =
      data.brideName && data.groomName
        ? `${data.brideName} & ${data.groomName} — Engagement`
        : "Engagement Ceremony";
    const locationParts = [data.venueName, data.venueAddress].filter(Boolean);
    const location = locationParts.join(", ");
    const mapUrl = (data.mapUrl || "").trim();
    const detailsParts = [data.message, mapUrl ? `Directions: ${mapUrl}` : ""].filter(Boolean);
    const details = detailsParts.join("\n\n");

    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: summary,
      dates: `${startLocalStr}/${endLocalStr}`,
      ctz: timeZone,
      location,
      details
    });

    const icsLines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Memo Engagement//Invitation//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:engagement-${dateMatch[0]}@memo-engagement`,
      `DTSTAMP:${formatUtcCompact(new Date())}`,
      `DTSTART:${startUtc}`,
      `DTEND:${endUtc}`,
      `SUMMARY:${escapeIcsText(summary)}`,
      `LOCATION:${escapeIcsText(location)}`,
      `DESCRIPTION:${escapeIcsText(details)}`,
      ...(mapUrl && /^https?:\/\//i.test(mapUrl) ? [`URL:${mapUrl}`] : []),
      "END:VEVENT",
      "END:VCALENDAR"
    ];

    return {
      googleUrl: `https://calendar.google.com/calendar/render?${params.toString()}`,
      icsContent: `${icsLines.join("\r\n")}\r\n`,
      icsFilename: "engagement-invitation.ics"
    };
  }

  function updateCalendarActions(data) {
    if (!calendarAction) return;
    calendarEvent = buildCalendarEvent(data);
    if (!calendarEvent) {
      calendarAction.hidden = true;
      return;
    }
    calendarAction.hidden = false;
    if (googleCalLink) {
      googleCalLink.href = calendarEvent.googleUrl;
    }
  }

  function setCalendarMenuOpen(isOpen, { focusItem = false, restoreFocus = false } = {}) {
    if (!calendarBtn || !calendarMenu) return;
    calendarBtn.setAttribute("aria-expanded", String(isOpen));
    calendarMenu.hidden = !isOpen;
    if (detailsGrid) {
      detailsGrid.classList.toggle("is-menu-open", isOpen);
    }
    if (dateBox) {
      dateBox.classList.toggle("is-menu-open", isOpen);
    }
    if (isOpen && focusItem) {
      const firstItem = calendarMenu.querySelector('[role="menuitem"]');
      if (firstItem) firstItem.focus();
    } else if (!isOpen && restoreFocus) {
      calendarBtn.focus();
    }
  }

  function downloadIcsFile() {
    if (!calendarEvent) return;
    const blob = new Blob([calendarEvent.icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = calendarEvent.icsFilename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function clearScheduledTimers() {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
  }

  function initScratchCanvas() {
    if (!scratchCanvas) return;
    const zone = scratchCanvas.parentElement;
    if (!zone) return;
    const rect = zone.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    scratchCanvas.width = Math.round(rect.width * dpr);
    scratchCanvas.height = Math.round(rect.height * dpr);

    const ctx = scratchCanvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";

    // Rose-champagne metallic foil gradient
    const foilGrad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    foilGrad.addColorStop(0, "#f2cdd7");
    foilGrad.addColorStop(0.36, "#f4e1c8");
    foilGrad.addColorStop(0.7, "#e8c0cc");
    foilGrad.addColorStop(1, "#efd6ba");
    ctx.fillStyle = foilGrad;
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Subtle diagonal metallic sheen lines
    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
    ctx.lineWidth = 10;
    for (let x = -rect.height; x < rect.width + rect.height; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + rect.height * 0.65, rect.height);
      ctx.stroke();
    }
    ctx.restore();

    // Soft foil border inset & sparkle dots
    ctx.strokeStyle = "rgba(198, 148, 73, 0.35)";
    ctx.lineWidth = 1;
    ctx.strokeRect(6, 6, rect.width - 12, rect.height - 12);

    ctx.fillStyle = "rgba(255, 253, 249, 0.62)";
    const sparkles = [
      [0.16, 0.24, 2.1],
      [0.84, 0.22, 1.8],
      [0.2, 0.78, 1.7],
      [0.81, 0.76, 2.2],
      [0.5, 0.19, 1.5]
    ];
    sparkles.forEach(([rx, ry, r]) => {
      ctx.beginPath();
      ctx.arc(rect.width * rx, rect.height * ry, r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Prompt engraved directly onto the foil
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#7b2d43";
    ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText("Scratch here", rect.width / 2, rect.height / 2 - 9);
    ctx.fillStyle = "rgba(123, 45, 67, 0.82)";
    ctx.font = 'italic 500 13px "Cormorant Garamond", Georgia, serif';
    ctx.fillText("to reveal our secret", rect.width / 2, rect.height / 2 + 11);

    isScratched = false;
    isDrawing = false;
    lastPointer = null;
    scratchCanvas.classList.remove("is-cleared");
    postcardWrapper.classList.remove("is-revealed");
    if (scratchBrideM) scratchBrideM.classList.remove("is-hidden-for-flight");
    if (scratchGroomM) scratchGroomM.classList.remove("is-hidden-for-flight");
    if (postcardHintText) {
      postcardHintText.textContent = "Scratch to reveal the secret";
    }
  }

  function getCanvasPoint(event) {
    const rect = scratchCanvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };
  }

  function scratchAt(from, to) {
    if (!scratchCanvas) return;
    const ctx = scratchCanvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 36;
    ctx.beginPath();
    if (from) {
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    } else {
      ctx.arc(to.x, to.y, 18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function checkScratchProgress(force = false) {
    if (isScratched || !scratchCanvas) return;
    const now = performance.now();
    if (!force && now - lastCheckTime < 65) return;
    lastCheckTime = now;

    const ctx = scratchCanvas.getContext("2d", { willReadFrequently: true });
    if (!ctx || !scratchCanvas.width || !scratchCanvas.height) return;

    // Sample the central 70% x 76% region where the cursive M rests
    const sx = Math.floor(scratchCanvas.width * 0.15);
    const sy = Math.floor(scratchCanvas.height * 0.12);
    const sw = Math.max(1, Math.floor(scratchCanvas.width * 0.7));
    const sh = Math.max(1, Math.floor(scratchCanvas.height * 0.76));
    const pixels = ctx.getImageData(sx, sy, sw, sh).data;

    let cleared = 0;
    let total = 0;
    const step = 16; // sample every 4th RGBA pixel
    for (let i = 3; i < pixels.length; i += step) {
      total += 1;
      if (pixels[i] < 80) cleared += 1;
    }

    if (total > 0 && cleared / total >= 0.36) {
      revealSecretAndOpen();
    }
  }

  function cancelActiveFlights() {
    activeFlightAnimations.forEach((anim) => anim.cancel());
    activeFlightAnimations = [];
  }

  function measureFinalTargets(brideTarget, groomTarget, ringsTarget) {
    invitationStage.classList.add("is-measuring");
    void invitationStage.offsetWidth;
    const brideMetrics = {
      rect: brideTarget.getBoundingClientRect(),
      fontSize: parseFloat(getComputedStyle(brideTarget).fontSize) || 54
    };
    const groomMetrics = {
      rect: groomTarget.getBoundingClientRect(),
      fontSize: parseFloat(getComputedStyle(groomTarget).fontSize) || 54
    };
    const ringsRect = ringsTarget ? ringsTarget.getBoundingClientRect() : null;
    invitationStage.classList.remove("is-measuring");
    void invitationStage.offsetWidth;
    return { brideMetrics, groomMetrics, ringsRect };
  }

  function animateRingsFlight(targetRect, duration) {
    if (!flyingRings || !ringLeftEl || !ringRightEl || !unitedRingsEmblem || !targetRect) return null;

    const leftRect = ringLeftEl.getBoundingClientRect();
    const rightRect = ringRightEl.getBoundingClientRect();

    const fromCenterX = (leftRect.left + leftRect.width / 2 + rightRect.left + rightRect.width / 2) / 2;
    const fromCenterY =
      (leftRect.top + leftRect.height * 0.5625 + rightRect.top + rightRect.height * 0.5625) / 2;
    const toCenterX = targetRect.left + targetRect.width / 2;
    const toCenterY = targetRect.top + targetRect.height * (39 / 74);

    const fromDx = fromCenterX - toCenterX;
    const fromDy = fromCenterY - toCenterY;
    const fromScale = (leftRect.width / 80) / (targetRect.width / 120);

    flyingRings.style.left = `${targetRect.left}px`;
    flyingRings.style.top = `${targetRect.top}px`;
    flyingRings.style.width = `${targetRect.width}px`;
    flyingRings.style.height = `${targetRect.height}px`;
    flyingRings.hidden = false;

    ringLeftEl.classList.add("is-flight-hidden");
    ringRightEl.classList.add("is-flight-hidden");
    unitedRingsEmblem.classList.add("is-flight-hidden");

    const anim = flyingRings.animate(
      [
        { transform: `translate3d(${fromDx}px, ${fromDy}px, 0) scale(${fromScale})` },
        {
          transform: `translate3d(${fromDx * 0.45}px, ${fromDy * 0.45 - 16}px, 0) scale(${(fromScale + 1) * 0.52})`,
          offset: 0.48
        },
        { transform: "translate3d(0px, 0px, 0) scale(1)" }
      ],
      {
        duration,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards"
      }
    );
    activeFlightAnimations.push(anim);
    return anim;
  }

  function animateLetterFlight(sourceEl, flyingEl, targetEl, targetMetrics, arcOffsetY, duration) {
    const fromRect = sourceEl.getBoundingClientRect();
    const fromFontSize = parseFloat(getComputedStyle(sourceEl).fontSize) || 56;
    const { rect: toRect, fontSize: toFontSize } = targetMetrics;

    flyingEl.style.left = `${fromRect.left}px`;
    flyingEl.style.top = `${fromRect.top}px`;
    flyingEl.style.width = `${fromRect.width}px`;
    flyingEl.style.height = `${fromRect.height}px`;
    flyingEl.style.fontSize = `${fromFontSize}px`;
    flyingEl.hidden = false;

    sourceEl.classList.add("is-hidden-for-flight");
    targetEl.classList.add("is-flight-hidden");

    const dx = toRect.left + toRect.width / 2 - (fromRect.left + fromRect.width / 2);
    const dy = toRect.top + toRect.height / 2 - (fromRect.top + fromRect.height / 2);
    const scaleRatio = toFontSize / fromFontSize;

    const anim = flyingEl.animate(
      [
        { transform: "translate3d(0px, 0px, 0) scale(1)" },
        {
          transform: `translate3d(${dx * 0.48}px, ${dy * 0.45 + arcOffsetY}px, 0) scale(${(1 + scaleRatio) * 0.52})`,
          offset: 0.45
        },
        { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${scaleRatio})` }
      ],
      {
        duration,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards"
      }
    );
    activeFlightAnimations.push(anim);
    return anim;
  }

  function launchFlyingMAndOpen(prefersReducedMotion) {
    const brideTarget = coupleHeading ? coupleHeading.querySelector(".name-initial--bride") : null;
    const groomTarget = coupleHeading ? coupleHeading.querySelector(".name-initial--groom") : null;
    const canFly =
      !prefersReducedMotion &&
      brideTarget &&
      groomTarget &&
      scratchBrideM &&
      scratchGroomM &&
      flyingBrideM &&
      flyingGroomM &&
      typeof flyingBrideM.animate === "function";

    if (!canFly) {
      postcardWrapper.classList.add("is-opening");
      bgSplitLayer.classList.add("is-faded");
      bgCoupleLayer.classList.add("is-active");
      timers.push(
        setTimeout(() => {
          postcardStage.classList.add("is-hidden");
          postcardStage.setAttribute("aria-hidden", "true");
          invitationStage.classList.add("is-visible");
          invitationStage.setAttribute("aria-hidden", "false");
          isAnimating = false;
        }, prefersReducedMotion ? 100 : 420)
      );
      return;
    }

    cancelActiveFlights();
    const { brideMetrics, groomMetrics, ringsRect } = measureFinalTargets(
      brideTarget,
      groomTarget,
      unitedRingsEmblem
    );
    const flightDuration = 1850;

    animateRingsFlight(ringsRect, flightDuration);
    const brideAnim = animateLetterFlight(
      scratchBrideM,
      flyingBrideM,
      brideTarget,
      brideMetrics,
      -22,
      flightDuration
    );
    animateLetterFlight(
      scratchGroomM,
      flyingGroomM,
      groomTarget,
      groomMetrics,
      14,
      flightDuration
    );

    // Open postcard & reveal details card while rings & both M letters glide into place
    musicPlayer.onDetailsOpen(flightDuration / 1000);
    postcardWrapper.classList.add("is-opening");
    bgSplitLayer.classList.add("is-faded");
    bgCoupleLayer.classList.add("is-active");
    postcardStage.classList.add("is-hidden");
    postcardStage.setAttribute("aria-hidden", "true");
    invitationStage.classList.add("is-visible");
    invitationStage.setAttribute("aria-hidden", "false");

    let finished = false;
    const finishFlight = () => {
      if (finished) return;
      finished = true;
      brideTarget.classList.remove("is-flight-hidden");
      groomTarget.classList.remove("is-flight-hidden");
      if (unitedRingsEmblem) unitedRingsEmblem.classList.remove("is-flight-hidden");
      requestAnimationFrame(() => {
        if (!invitationStage.classList.contains("is-visible")) return;
        flyingBrideM.hidden = true;
        flyingGroomM.hidden = true;
        if (flyingRings) flyingRings.hidden = true;
        cancelActiveFlights();
        isAnimating = false;
      });
    };

    brideAnim.onfinish = finishFlight;
    timers.push(setTimeout(finishFlight, flightDuration + 80));
  }

  function revealSecretAndOpen() {
    if (isScratched || isAnimating || invitationStage.classList.contains("is-visible")) return;
    isScratched = true;
    isDrawing = false;
    isAnimating = true;
    clearScheduledTimers();

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const revealPause = prefersReducedMotion ? 100 : 1300;

    if (scratchCanvas) {
      scratchCanvas.classList.add("is-cleared");
    }
    postcardWrapper.classList.add("is-revealed", "is-uniting");
    bgSplitLayer.classList.add("is-merging");
    if (postcardHintText) {
      postcardHintText.textContent = "Secret revealed — opening invitation…";
    }
    musicPlayer.onReveal();

    timers.push(
      setTimeout(() => {
        launchFlyingMAndOpen(prefersReducedMotion);
      }, revealPause)
    );
  }

  function replayPostcard() {
    setCalendarMenuOpen(false);
    musicPlayer.reset();
    clearScheduledTimers();
    cancelActiveFlights();
    if (flyingBrideM) flyingBrideM.hidden = true;
    if (flyingGroomM) flyingGroomM.hidden = true;
    if (flyingRings) flyingRings.hidden = true;
    if (ringLeftEl) ringLeftEl.classList.remove("is-flight-hidden");
    if (ringRightEl) ringRightEl.classList.remove("is-flight-hidden");
    if (unitedRingsEmblem) unitedRingsEmblem.classList.remove("is-flight-hidden");
    if (coupleHeading) {
      coupleHeading.querySelectorAll(".name-initial").forEach((el) => {
        el.classList.remove("is-flight-hidden");
      });
    }

    isAnimating = false;

    invitationStage.classList.remove("is-visible");
    invitationStage.setAttribute("aria-hidden", "true");

    bgCoupleLayer.classList.remove("is-active");
    bgSplitLayer.classList.remove("is-faded", "is-merging");

    postcardWrapper.classList.remove("is-uniting", "is-opening", "is-revealed");
    postcardStage.classList.remove("is-hidden");
    postcardStage.setAttribute("aria-hidden", "false");

    requestAnimationFrame(() => {
      initScratchCanvas();
    });
    postcardWrapper.focus();
  }

  // Event Listeners
  if (scratchCanvas) {
    scratchCanvas.addEventListener("pointerdown", (event) => {
      if (isScratched || isAnimating) return;
      event.preventDefault();
      isDrawing = true;
      if (scratchCanvas.setPointerCapture) {
        try {
          scratchCanvas.setPointerCapture(event.pointerId);
        } catch {
          // Ignore capture errors on synthetic events
        }
      }
      musicPlayer.onFirstScratch();
      const pt = getCanvasPoint(event);
      scratchAt(null, pt);
      lastPointer = pt;
    });

    scratchCanvas.addEventListener("pointermove", (event) => {
      if (!isDrawing || isScratched || isAnimating) return;
      musicPlayer.ensureUnlocked();
      const pt = getCanvasPoint(event);
      scratchAt(lastPointer, pt);
      lastPointer = pt;
      checkScratchProgress(false);
    });

    const endScratch = () => {
      if (!isDrawing) return;
      musicPlayer.ensureUnlocked();
      isDrawing = false;
      lastPointer = null;
      checkScratchProgress(true);
    };

    scratchCanvas.addEventListener("pointerup", endScratch);
    scratchCanvas.addEventListener("pointercancel", endScratch);
  }

  postcardWrapper.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      revealSecretAndOpen();
    }
  });

  if (brideBgImg) brideBgImg.addEventListener("load", alignSplitFaces);
  if (groomBgImg) groomBgImg.addEventListener("load", alignSplitFaces);

  window.addEventListener("resize", () => {
    alignSplitFaces();
    if (!isScratched && !isAnimating) {
      initScratchCanvas();
    }
  });

  replayBtn.addEventListener("click", replayPostcard);

  if (calendarBtn && calendarMenu) {
    calendarBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      const willOpen = calendarMenu.hidden;
      setCalendarMenuOpen(willOpen);
    });

    calendarBtn.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setCalendarMenuOpen(true, { focusItem: true });
      }
    });

    calendarMenu.addEventListener("keydown", (event) => {
      const items = Array.from(calendarMenu.querySelectorAll('[role="menuitem"]'));
      const currentIndex = items.indexOf(document.activeElement);
      if (event.key === "Escape") {
        event.preventDefault();
        setCalendarMenuOpen(false, { restoreFocus: true });
      } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const delta = event.key === "ArrowDown" ? 1 : -1;
        const nextIndex = (currentIndex + delta + items.length) % items.length;
        items[nextIndex]?.focus();
      } else if (event.key === "Home") {
        event.preventDefault();
        items[0]?.focus();
      } else if (event.key === "End") {
        event.preventDefault();
        items[items.length - 1]?.focus();
      } else if (event.key === "Tab") {
        setCalendarMenuOpen(false);
      }
    });

    if (googleCalLink) {
      googleCalLink.addEventListener("click", () => {
        setCalendarMenuOpen(false);
      });
    }

    if (downloadIcsBtn) {
      downloadIcsBtn.addEventListener("click", () => {
        downloadIcsFile();
        setCalendarMenuOpen(false);
      });
    }

    document.addEventListener("click", (event) => {
      if (!calendarMenu.hidden && calendarAction && !calendarAction.contains(event.target)) {
        setCalendarMenuOpen(false);
      }
    });

    document.addEventListener("focusin", (event) => {
      if (!calendarMenu.hidden && calendarAction && !calendarAction.contains(event.target)) {
        setCalendarMenuOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !calendarMenu.hidden) {
        event.preventDefault();
        setCalendarMenuOpen(false, { restoreFocus: true });
      }
    });
  }

  // Background Music Controller (Sample-accurate crossfade loop + <audio> & Web Audio fallback)
  const musicPlayer = (() => {
    const cfg = Object.assign(
      {
        enabled: true,
        src: "",
        volume: 0.62,
        fadeInSeconds: 1.5,
        startOffsetSeconds: 0,
        loopCrossfadeSeconds: 1.6
      },
      baseConfig.music || {}
    );
    const targetVol = Math.max(0.05, Math.min(1, Number(cfg.volume) || 0.62));
    const fadeSec = Math.max(0.4, Number(cfg.fadeInSeconds) || 1.5);
    const startOffset = Math.max(0, Number(cfg.startOffsetSeconds) || 0);
    const loopXfadeSec = Math.max(0.4, Number(cfg.loopCrossfadeSeconds) || 1.6);

    let isPlaying = false;
    let userMuted = false;
    let useSynthFallback = !cfg.src || !bgMusicAudio;
    let htmlFadeRaf = null;
    let htmlMonitorTimer = null;
    let audioCtx = null;
    let masterGain = null;
    let reverbNode = null;
    let synthTimer = null;
    let stepIndex = 0;

    // Decoded buffer crossfade engine (eliminates restart gap & tail cutoffs)
    let prefetchedBytes = null;
    let decodedBuffer = null;
    let decodePromise = null;
    let loopGen = 0;
    let nextLoopTimer = null;
    let activeBufferSources = [];

    // Dual-deck HTMLAudio fallback when Web Audio buffer is unavailable (e.g. file://)
    const deckA = bgMusicAudio;
    const deckB = bgMusicAudio ? bgMusicAudio.cloneNode() : null;
    if (deckA) deckA.loop = false;
    if (deckB) {
      deckB.id = "";
      deckB.loop = false;
    }
    let activeDeck = deckA;
    let crossfadingDecks = false;
    let currentHtmlVol = targetVol;

    const BARS = [
      { bass: 174.61, chord: [261.63, 349.23, 440.0, 523.25], melody: [440.0, null, 523.25, 587.33, null, 523.25] },
      { bass: 146.83, chord: [220.0, 293.66, 349.23, 440.0], melody: [440.0, null, 349.23, 392.0, null, 440.0] },
      { bass: 116.54, chord: [233.08, 293.66, 349.23, 466.16], melody: [349.23, null, 392.0, 440.0, null, 392.0] },
      { bass: 130.81, chord: [261.63, 329.63, 392.0, 466.16], melody: [392.0, null, 349.23, 329.63, null, 293.66] }
    ];

    function syncButton() {
      if (!musicToggleBtn) return;
      musicToggleBtn.hidden = !cfg.enabled;
      musicToggleBtn.classList.toggle("is-paused", !isPlaying);
      musicToggleBtn.setAttribute("aria-pressed", String(isPlaying));
      if (musicToggleLabel) {
        musicToggleLabel.textContent = isPlaying ? "Music On" : "Music Off";
      }
    }

    function createImpulse(ctx, duration = 2.1, decay = 2.6) {
      const len = Math.floor(ctx.sampleRate * duration);
      const impulse = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
        }
      }
      return impulse;
    }

    function ensureAudioCtx() {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        audioCtx = new Ctx();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0;
        reverbNode = audioCtx.createConvolver();
        reverbNode.buffer = createImpulse(audioCtx);
        const wetGain = audioCtx.createGain();
        wetGain.gain.value = 0.28;
        masterGain.connect(audioCtx.destination);
        masterGain.connect(reverbNode);
        reverbNode.connect(wetGain);
        wetGain.connect(audioCtx.destination);
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    }

    function stopBufferSources() {
      loopGen += 1;
      if (nextLoopTimer) {
        clearTimeout(nextLoopTimer);
        nextLoopTimer = null;
      }
      activeBufferSources.forEach(({ src }) => {
        try {
          src.stop();
          src.disconnect();
        } catch {
          // Ignore already-stopped source
        }
      });
      activeBufferSources = [];
    }

    function scheduleBufferCycle(startWhen, isCrossfadeIn, gen) {
      if (!audioCtx || !masterGain || !decodedBuffer || gen !== loopGen || !isPlaying) return;
      const playStart = Math.min(startOffset, Math.max(0, decodedBuffer.duration - 4));
      const span = Math.max(2, decodedBuffer.duration - playStart);
      const xfade = Math.min(loopXfadeSec, span * 0.25);

      const src = audioCtx.createBufferSource();
      src.buffer = decodedBuffer;
      const cycleGain = audioCtx.createGain();
      if (isCrossfadeIn) {
        cycleGain.gain.setValueAtTime(0.0001, startWhen);
        cycleGain.gain.linearRampToValueAtTime(1.0, startWhen + xfade);
      } else {
        cycleGain.gain.setValueAtTime(1.0, startWhen);
      }
      const fadeOutStart = startWhen + span - xfade;
      cycleGain.gain.setValueAtTime(1.0, fadeOutStart);
      cycleGain.gain.linearRampToValueAtTime(0.0001, startWhen + span);

      src.connect(cycleGain);
      cycleGain.connect(masterGain);
      src.start(startWhen, playStart, span);
      src.stop(startWhen + span + 0.05);

      const entry = { src, cycleGain };
      activeBufferSources.push(entry);
      src.onended = () => {
        activeBufferSources = activeBufferSources.filter((item) => item !== entry);
      };

      const leadMs = Math.max(200, (fadeOutStart - audioCtx.currentTime - 0.14) * 1000);
      nextLoopTimer = setTimeout(() => {
        scheduleBufferCycle(fadeOutStart, true, gen);
      }, leadMs);
    }

    function tryPreloadAndDecode() {
      if (!cfg.src || typeof fetch !== "function") return;
      fetch(cfg.src)
        .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error("Audio fetch failed"))))
        .then((buf) => {
          prefetchedBytes = buf;
          const Ctx = window.AudioContext || window.webkitAudioContext;
          if (!Ctx) return null;
          if (!audioCtx) {
            audioCtx = new Ctx();
            masterGain = audioCtx.createGain();
            masterGain.gain.value = 0;
            reverbNode = audioCtx.createConvolver();
            reverbNode.buffer = createImpulse(audioCtx);
            const wetGain = audioCtx.createGain();
            wetGain.gain.value = 0.28;
            masterGain.connect(audioCtx.destination);
            masterGain.connect(reverbNode);
            reverbNode.connect(wetGain);
            wetGain.connect(audioCtx.destination);
          }
          if (!decodePromise) {
            decodePromise = audioCtx.decodeAudioData(prefetchedBytes.slice(0)).then((decoded) => {
              decodedBuffer = decoded;
              return decoded;
            });
          }
          return decodePromise;
        })
        .catch(() => {
          // Offline / file:// fallback: HTMLAudio decks remain active
        });
    }

    function pluckNote(freq, time, dur, gainAmt, isMelody) {
      if (!audioCtx || !masterGain) return;
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const filter = audioCtx.createBiquadFilter();
      const env = audioCtx.createGain();
      const osc2Gain = audioCtx.createGain();

      osc1.type = isMelody ? "sine" : "triangle";
      osc1.frequency.setValueAtTime(freq, time);
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(freq * 2, time);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(isMelody ? 1800 : 1200, time);
      filter.frequency.exponentialRampToValueAtTime(420, time + dur);

      env.gain.setValueAtTime(0.0001, time);
      env.gain.linearRampToValueAtTime(gainAmt, time + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      osc2Gain.gain.value = isMelody ? 0.12 : 0.18;
      osc1.connect(filter);
      osc2.connect(osc2Gain);
      osc2Gain.connect(filter);
      filter.connect(env);
      env.connect(masterGain);

      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + dur + 0.05);
      osc2.stop(time + dur + 0.05);
    }

    function scheduleBeat() {
      if (!audioCtx || !isPlaying || !useSynthFallback) return;
      const now = audioCtx.currentTime;
      const bar = BARS[Math.floor(stepIndex / 6) % BARS.length];
      const beat = stepIndex % 6;
      if (beat === 0) {
        pluckNote(bar.bass, now + 0.02, 2.2, 0.24, false);
      }
      const arpOrder = [0, 1, 2, 3, 2, 1];
      pluckNote(bar.chord[arpOrder[beat]], now + 0.02, 0.95, beat === 0 || beat === 3 ? 0.12 : 0.08, false);
      const melFreq = bar.melody[beat];
      if (melFreq) {
        pluckNote(melFreq, now + 0.03, 1.35, 0.09, true);
      }
      stepIndex += 1;
    }

    function fadeHtmlDeck(deck, destVol, durSec, onDone) {
      if (!deck) return;
      if (deck._fadeRaf) cancelAnimationFrame(deck._fadeRaf);
      const startVol = deck.volume;
      const startTime = performance.now();
      const ms = Math.max(50, durSec * 1000);
      function tick(now) {
        const t = Math.min(1, (now - startTime) / ms);
        deck.volume = Math.max(0, Math.min(1, startVol + (destVol - startVol) * t));
        if (t < 1) {
          deck._fadeRaf = requestAnimationFrame(tick);
        } else {
          deck._fadeRaf = null;
          if (destVol === 0) deck.pause();
          if (onDone) onDone();
        }
      }
      deck._fadeRaf = requestAnimationFrame(tick);
    }

    function seekDeckToOffset(deck) {
      if (!deck) return;
      try {
        if (deck.readyState >= 1) {
          deck.currentTime = Math.min(startOffset, Math.max(0, (deck.duration || 30) - 2));
        }
      } catch {
        // Ignore seek errors before metadata loads
      }
    }

    function stopHtmlLoopMonitor() {
      if (htmlMonitorTimer) {
        clearInterval(htmlMonitorTimer);
        htmlMonitorTimer = null;
      }
      crossfadingDecks = false;
    }

    function startHtmlLoopMonitor() {
      stopHtmlLoopMonitor();
      if (!deckA || !deckB) return;
      htmlMonitorTimer = setInterval(() => {
        if (!isPlaying || decodedBuffer || useSynthFallback || !activeDeck || crossfadingDecks) return;
        const dur = activeDeck.duration;
        if (!dur || !Number.isFinite(dur)) return;
        const remaining = dur - activeDeck.currentTime;
        if (remaining <= loopXfadeSec + 0.08) {
          crossfadingDecks = true;
          const outgoing = activeDeck;
          const incoming = activeDeck === deckA ? deckB : deckA;
          activeDeck = incoming;
          seekDeckToOffset(incoming);
          incoming.volume = 0.01;
          const p = incoming.play();
          if (p && typeof p.catch === "function") {
            p.catch(() => {
              // Single-deck fallback if browser blocks second element
              activeDeck = outgoing;
              crossfadingDecks = false;
            });
          }
          fadeHtmlDeck(outgoing, 0, loopXfadeSec, () => {
            seekDeckToOffset(outgoing);
            crossfadingDecks = false;
          });
          fadeHtmlDeck(incoming, currentHtmlVol, loopXfadeSec);
        }
      }, 120);
    }

    function startSynth(destVol, durSec) {
      useSynthFallback = true;
      const ctx = ensureAudioCtx();
      if (!ctx || !masterGain) return;
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(masterGain.gain.value || 0.001, now);
      masterGain.gain.linearRampToValueAtTime(destVol, now + durSec);
      if (!synthTimer) {
        scheduleBeat();
        synthTimer = setInterval(scheduleBeat, 410);
      }
    }

    function pauseAllDecks(immediate = false) {
      stopHtmlLoopMonitor();
      [deckA, deckB].forEach((deck) => {
        if (!deck) return;
        if (immediate) {
          if (deck._fadeRaf) {
            cancelAnimationFrame(deck._fadeRaf);
            deck._fadeRaf = null;
          }
          deck.pause();
          deck.volume = 0;
          seekDeckToOffset(deck);
        } else if (!deck.paused) {
          fadeHtmlDeck(deck, 0, 0.25);
        }
      });
    }

    let pendingPlayOnGesture = false;

    function start(ratio = 1.0, durSec = 0.08) {
      if (!cfg.enabled) return;
      const destVol = Math.max(0.02, targetVol * ratio);
      currentHtmlVol = destVol;
      isPlaying = true;
      pendingPlayOnGesture = false;

      if (!useSynthFallback && decodedBuffer) {
        pauseAllDecks(true);
        if (synthTimer) { clearInterval(synthTimer); synthTimer = null; }
        const ctx = ensureAudioCtx();
        if (ctx && masterGain) {
          stopBufferSources();
          const beginAt = () => {
            const now = ctx.currentTime;
            masterGain.gain.cancelScheduledValues(now);
            masterGain.gain.setValueAtTime(Math.max(0.08, destVol * 0.8), now);
            masterGain.gain.linearRampToValueAtTime(destVol, now + durSec);
            scheduleBufferCycle(now + 0.005, false, loopGen);
          };
          if (ctx.state === "running") {
            beginAt();
          } else {
            ctx.resume().then(() => {
              if (isPlaying && !useSynthFallback) beginAt();
            }).catch(() => {
              pendingPlayOnGesture = true;
            });
          }
        }
      } else if (!useSynthFallback && activeDeck) {
        if (synthTimer) { clearInterval(synthTimer); synthTimer = null; }
        seekDeckToOffset(activeDeck);
        if (activeDeck.paused) {
          activeDeck.volume = destVol;
          const playPromise = activeDeck.play();
          if (playPromise && typeof playPromise.catch === "function") {
            playPromise.catch(() => {
              pendingPlayOnGesture = true;
            });
          }
        } else {
          fadeHtmlDeck(activeDeck, destVol, durSec);
        }
        startHtmlLoopMonitor();
      } else {
        startSynth(destVol, durSec);
      }
      syncButton();
    }

    function swellTo(ratio = 1.0, durSec = fadeSec) {
      if (!cfg.enabled) return;
      const destVol = Math.max(0.02, targetVol * ratio);
      currentHtmlVol = destVol;
      if (!isPlaying) {
        start(ratio, Math.min(durSec, 0.25));
        return;
      }
      if (!useSynthFallback && decodedBuffer && audioCtx && masterGain) {
        const now = audioCtx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(masterGain.gain.value, now);
        masterGain.gain.linearRampToValueAtTime(destVol, now + durSec);
      } else if (!useSynthFallback && activeDeck) {
        fadeHtmlDeck(activeDeck, destVol, durSec);
      } else if (audioCtx && masterGain) {
        const now = audioCtx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(masterGain.gain.value, now);
        masterGain.gain.linearRampToValueAtTime(destVol, now + durSec);
      }
    }

    function stop(immediate = false) {
      isPlaying = false;
      if (synthTimer) { clearInterval(synthTimer); synthTimer = null; }
      stopBufferSources();
      if (masterGain && audioCtx) {
        const now = audioCtx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(masterGain.gain.value, now);
        masterGain.gain.linearRampToValueAtTime(0.0001, now + (immediate ? 0.06 : 0.28));
      }
      pauseAllDecks(immediate);
      syncButton();
    }

    if (cfg.src && deckA) {
      deckA.src = cfg.src;
      deckA.addEventListener("loadedmetadata", () => {
        if (!isPlaying) seekDeckToOffset(deckA);
      });
      deckA.addEventListener("error", () => {
        if (!useSynthFallback && !decodedBuffer) {
          useSynthFallback = true;
          if (isPlaying) startSynth(targetVol, 0.8);
        }
      });
      if (deckB) {
        deckB.src = cfg.src;
        deckB.addEventListener("loadedmetadata", () => seekDeckToOffset(deckB));
      }
      tryPreloadAndDecode();
    }

    if (musicToggleBtn) {
      musicToggleBtn.addEventListener("click", () => {
        if (isPlaying) {
          userMuted = true;
          stop(false);
        } else {
          userMuted = false;
          start(1.0, 0.25);
        }
      });
    }

    syncButton();
    return {
      onFirstScratch() {
        if (cfg.enabled && !userMuted && !isPlaying) {
          start(0.82, 0.08);
        }
      },
      ensureUnlocked() {
        if (!cfg.enabled || userMuted || !isPlaying) return;
        if (audioCtx && audioCtx.state === "suspended") {
          audioCtx.resume().catch(() => {});
        }
        if (pendingPlayOnGesture && !useSynthFallback && activeDeck && activeDeck.paused && !decodedBuffer) {
          pendingPlayOnGesture = false;
          activeDeck.volume = currentHtmlVol;
          activeDeck.play().catch(() => {
            pendingPlayOnGesture = true;
          });
        }
      },
      onReveal() {
        if (cfg.enabled && !userMuted) {
          this.ensureUnlocked();
          swellTo(0.9, 0.9);
        }
      },
      onDetailsOpen(durSec) {
        if (cfg.enabled && !userMuted) {
          this.ensureUnlocked();
          swellTo(1.0, Math.max(0.8, durSec || fadeSec));
        }
      },
      reset() {
        userMuted = false;
        pendingPlayOnGesture = false;
        stop(true);
      }
    };
  })();

  // Initial Setup
  initPetals();
  renderInvitation(baseConfig);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (!isScratched) initScratchCanvas();
    });
  } else {
    initScratchCanvas();
  }
  initScratchCanvas();
})();
