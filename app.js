(() => {
  "use strict";

  const CONFIG = window.SITE_CONFIG;
  if (!CONFIG) {
    console.error("No se encontró window.SITE_CONFIG en config.js");
    return;
  }

  const STORAGE_KEY = "cr_soporte_bookings_v1";

  const ICONS = {
    monitor: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
    refresh: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>`,
    database: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,
    wifi: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>`,
    wrench: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
    layers: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`
  };

  const state = {
    selectedServiceId: CONFIG.services[0].id,
    viewYear: new Date().getFullYear(),
    viewMonth: new Date().getMonth(),
    selectedDate: null, // "YYYY-MM-DD"
    selectedTime: null, // "HH:MM"
    isLiveCalendar: Boolean(CONFIG.calendarScriptUrl && CONFIG.calendarScriptUrl.trim().startsWith("https://")),
    availabilityCache: new Map(),
    isSubmitting: false
  };

  // DOM refs
  const els = {
    servicesGrid: document.getElementById("servicesGrid"),
    serviceSelect: document.getElementById("serviceSelect"),
    selectedServiceSummary: document.getElementById("selectedServiceSummary"),
    calMonthLabel: document.getElementById("calMonthLabel"),
    calendarDays: document.getElementById("calendarDays"),
    calPrevBtn: document.getElementById("calPrevBtn"),
    calNextBtn: document.getElementById("calNextBtn"),
    selectedDateLabel: document.getElementById("selectedDateLabel"),
    slotsMeta: document.getElementById("slotsMeta"),
    slotsGrid: document.getElementById("slotsGrid"),
    syncStatusPill: document.getElementById("syncStatusPill"),
    syncStatusText: document.getElementById("syncStatusText"),
    bookingForm: document.getElementById("bookingForm"),
    formError: document.getElementById("formError"),
    submitBookingBtn: document.getElementById("submitBookingBtn"),
    privacyConsent: document.getElementById("privacyConsent"),
    summaryService: document.getElementById("summaryService"),
    summaryPrice: document.getElementById("summaryPrice"),
    summaryDate: document.getElementById("summaryDate"),
    summaryTime: document.getElementById("summaryTime"),
    summaryDuration: document.getElementById("summaryDuration"),
    confirmationCard: document.getElementById("confirmationCard"),
    confFolio: document.getElementById("confFolio"),
    confTitle: document.getElementById("confTitle"),
    confSubtitle: document.getElementById("confSubtitle"),
    confDetails: document.getElementById("confDetails"),
    confWhatsappBtn: document.getElementById("confWhatsappBtn"),
    confGcalBtn: document.getElementById("confGcalBtn"),
    confIcsBtn: document.getElementById("confIcsBtn"),
    newBookingBtn: document.getElementById("newBookingBtn"),
    currentYear: document.getElementById("currentYear"),
    menuToggle: document.getElementById("menuToggle"),
    mainNav: document.getElementById("mainNav"),
    myBookingsModal: document.getElementById("myBookingsModal"),
    myBookingsList: document.getElementById("myBookingsList"),
    openMyBookingsBtn: document.getElementById("openMyBookingsBtn"),
    bookingsCountBadge: document.getElementById("bookingsCountBadge"),
    toast: document.getElementById("toast")
  };

  /* ============================================================
     UTILIDADES DE FECHA Y FORMATO
     ============================================================ */
  const pad = (n) => String(n).padStart(2, "0");

  function toDateKey(date) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  function parseDateKey(key) {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function formatDateLong(key) {
    if (!key) return "Por elegir";
    const d = parseDateKey(key);
    return new Intl.DateTimeFormat("es-MX", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(d);
  }

  function formatMonthYear(year, month) {
    return new Intl.DateTimeFormat("es-MX", {
      month: "long",
      year: "numeric"
    }).format(new Date(year, month, 1));
  }

  function timeToMinutes(hhmm) {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + m;
  }

  function minutesToTime(total) {
    const h = Math.floor(total / 60);
    const m = total % 60;
    return `${pad(h)}:${pad(m)}`;
  }

  function formatTime12h(hhmm) {
    const [h, m] = hhmm.split(":").map(Number);
    const suffix = h >= 12 ? "p. m." : "a. m.";
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${pad(m)} ${suffix}`;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getService(id) {
    return CONFIG.services.find((s) => s.id === id) || CONFIG.services[0];
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.remove("hidden");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      els.toast.classList.add("hidden");
    }, 3200);
  }

  function showFormError(message) {
    if (!message) {
      els.formError.classList.add("hidden");
      els.formError.textContent = "";
      return;
    }
    els.formError.textContent = message;
    els.formError.classList.remove("hidden");
  }

  /* ============================================================
     ALMACENAMIENTO LOCAL (Citas del cliente)
     ============================================================ */
  function loadLocalBookings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveLocalBooking(booking) {
    const list = loadLocalBookings();
    list.unshift(booking);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 30)));
    } catch {
      // Ignorar si almacenamiento lleno
    }
    updateBookingsBadge();
  }

  function updateBookingsBadge() {
    const count = loadLocalBookings().length;
    if (count > 0) {
      els.bookingsCountBadge.textContent = String(count);
      els.bookingsCountBadge.classList.remove("hidden");
    } else {
      els.bookingsCountBadge.classList.add("hidden");
    }
  }

  /* ============================================================
     RENDER: SERVICIOS Y PRECIOS
     ============================================================ */
  function renderServices() {
    els.servicesGrid.innerHTML = CONFIG.services
      .map(
        (srv) => `
        <article class="service-card ${srv.featured ? "is-featured" : ""}">
          <div class="service-top">
            <div class="service-icon" aria-hidden="true">${ICONS[srv.icon] || ICONS.shield}</div>
            <div class="service-price">
              <strong>${escapeHtml(srv.priceLabel)}</strong>
              <small>${escapeHtml(srv.priceNote)}</small>
            </div>
          </div>
          <h3>${escapeHtml(srv.name)}</h3>
          <p>${escapeHtml(srv.description)}</p>
          <div class="service-tags">
            ${srv.platforms.map((p) => `<span class="tag">${escapeHtml(p)}</span>`).join("")}
          </div>
          ${srv.extras ? `<ul class="service-extras">${srv.extras.map((ex) => `<li><span>${escapeHtml(ex.name)}</span><strong>${escapeHtml(ex.priceLabel)}</strong></li>`).join("")}</ul>` : ""}
          ${srv.finePrint ? `<p class="service-fine-print">${escapeHtml(srv.finePrint)}</p>` : ""}
          <button type="button" class="btn btn-outline btn-block" data-select-service="${escapeHtml(srv.id)}">
            Agendar este servicio
          </button>
        </article>`
      )
      .join("");

    els.serviceSelect.innerHTML = CONFIG.services
      .map(
        (srv) =>
          `<option value="${escapeHtml(srv.id)}">${escapeHtml(srv.name)} — ${escapeHtml(srv.priceLabel)}</option>`
      )
      .join("");

    els.servicesGrid.querySelectorAll("[data-select-service]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-select-service");
        state.selectedServiceId = id;
        els.serviceSelect.value = id;
        updateServiceSummary();
        document.getElementById("agendar").scrollIntoView({ behavior: "smooth" });
        if (state.selectedDate) {
          loadSlotsForDate(state.selectedDate);
        }
      });
    });

    els.serviceSelect.addEventListener("change", () => {
      state.selectedServiceId = els.serviceSelect.value;
      updateServiceSummary();
      if (state.selectedDate) {
        loadSlotsForDate(state.selectedDate);
      }
    });

    updateServiceSummary();
  }

  function getSelectedModality() {
    const modalityEl = document.querySelector('input[name="modality"]:checked');
    return modalityEl ? modalityEl.value : "Presencial / Entrega de equipo";
  }

  function effectivePriceLabel(srv, modality) {
    if (modality === "Asistencia remota" && srv.remotePriceLabel) {
      return srv.remotePriceLabel;
    }
    return srv.priceLabel;
  }

  function applyModalityRules(srv) {
    const remote = document.querySelector('input[name="modality"][value="Asistencia remota"]');
    const home = document.querySelector('input[name="modality"][value="A domicilio"]');
    const hint = document.getElementById("modalityHint");
    if (!remote || !home) return;
    if (srv.homeOnly) {
      if (remote.checked) home.checked = true;
      remote.disabled = true;
      if (hint) hint.classList.remove("hidden");
    } else {
      remote.disabled = false;
      if (hint) hint.classList.add("hidden");
    }
  }

  function applyZoneField() {
    const field = document.getElementById("zoneField");
    const input = document.getElementById("clientZone");
    if (!field || !input) return;
    const isHome = getSelectedModality() === "A domicilio";
    field.classList.toggle("hidden", !isHome);
    input.disabled = !isHome;
    if (!isHome) input.value = "";
  }

  function updateServiceSummary() {
    const srv = getService(state.selectedServiceId);
    applyModalityRules(srv);
    applyZoneField();
    const priceLabel = effectivePriceLabel(srv, getSelectedModality());
    els.selectedServiceSummary.innerHTML = `
      <span>${escapeHtml(srv.priceNote)} · Duración aprox. ${srv.durationMinutes} min</span>
      <strong>${escapeHtml(priceLabel)}</strong>
    `;
    els.summaryService.textContent = srv.shortName;
    els.summaryPrice.textContent = priceLabel;
    els.summaryDuration.textContent = `${srv.durationMinutes} min`;
  }

  function updateSummaryDateTime() {
    els.summaryDate.textContent = state.selectedDate ? formatDateLong(state.selectedDate) : "Por elegir";
    els.summaryTime.textContent = state.selectedTime ? `${state.selectedTime} hrs (${formatTime12h(state.selectedTime)})` : "Por elegir";
  }

  /* ============================================================
     CALENDARIO Y DISPONIBILIDAD
     ============================================================ */
  function getTodayStart() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function getMaxDate() {
    const max = getTodayStart();
    max.setDate(max.getDate() + (CONFIG.maxDaysAhead || 45));
    return max;
  }

  function isDateSelectable(date) {
    const today = getTodayStart();
    const maxDate = getMaxDate();
    if (date < today || date > maxDate) return false;
    if ((CONFIG.closedDates || []).includes(toDateKey(date))) return false;
    const hours = CONFIG.schedule[date.getDay()];
    return Boolean(hours);
  }

  function findFirstAvailableDate() {
    const cursor = getTodayStart();
    const maxDate = getMaxDate();
    while (cursor <= maxDate) {
      if (isDateSelectable(cursor)) {
        const key = toDateKey(cursor);
        // Si es hoy, verificar si aún queda al menos un horario futuro hoy
        const generated = generateLocalSlots(key, getService(state.selectedServiceId).durationMinutes);
        if (generated.some((s) => s.available)) {
          return key;
        }
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    return null;
  }

  function renderCalendar() {
    const today = getTodayStart();
    const todayKey = toDateKey(today);
    const maxDate = getMaxDate();

    els.calMonthLabel.textContent = formatMonthYear(state.viewYear, state.viewMonth);

    const prevMonthEnd = new Date(state.viewYear, state.viewMonth, 0);
    els.calPrevBtn.disabled = prevMonthEnd < today;

    const nextMonthStart = new Date(state.viewYear, state.viewMonth + 1, 1);
    els.calNextBtn.disabled = nextMonthStart > maxDate;

    const firstDay = new Date(state.viewYear, state.viewMonth, 1);
    const daysInMonth = new Date(state.viewYear, state.viewMonth + 1, 0).getDate();
    // Lunes = 0, ..., Domingo = 6
    const offset = (firstDay.getDay() + 6) % 7;

    let html = "";
    for (let i = 0; i < offset; i++) {
      html += `<span class="cal-day is-empty" aria-hidden="true"></span>`;
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(state.viewYear, state.viewMonth, day);
      const key = toDateKey(date);
      const selectable = isDateSelectable(date);
      const classes = ["cal-day"];
      if (key === todayKey) classes.push("is-today");
      if (key === state.selectedDate) classes.push("is-selected");

      html += `<button type="button" class="${classes.join(" ")}" data-date="${key}" ${selectable ? "" : "disabled"} aria-label="${escapeHtml(formatDateLong(key))}">${day}</button>`;
    }

    els.calendarDays.innerHTML = html;
    els.calendarDays.querySelectorAll("[data-date]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedDate = btn.getAttribute("data-date");
        state.selectedTime = null;
        renderCalendar();
        updateSummaryDateTime();
        loadSlotsForDate(state.selectedDate);
      });
    });
  }

  function generateLocalSlots(dateKey, durationMinutes) {
    const date = parseDateKey(dateKey);
    const hours = CONFIG.schedule[date.getDay()];
    if (!hours) return [];

    const startMin = timeToMinutes(hours.start);
    const endMin = timeToMinutes(hours.end);
    const step = CONFIG.slotIntervalMinutes || 60;
    const leadMs = (CONFIG.minLeadMinutes || 60) * 60 * 1000;
    const nowMs = Date.now();

    const localBookings = loadLocalBookings().filter((b) => b.date === dateKey);
    const slots = [];

    for (let min = startMin; min + durationMinutes <= endMin; min += step) {
      const time = minutesToTime(min);
      const slotDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), Math.floor(min / 60), min % 60);
      const isPast = slotDate.getTime() < nowMs + leadMs;

      const overlapsLocal = localBookings.some((b) => {
        const bStart = timeToMinutes(b.time);
        const bEnd = bStart + (b.durationMinutes || 60);
        return min < bEnd && min + durationMinutes > bStart;
      });

      slots.push({
        time,
        available: !isPast && !overlapsLocal
      });
    }

    return slots;
  }

  function renderSyncStatus(mode, text) {
    els.syncStatusPill.classList.remove("is-live", "is-preview");
    if (mode === "live") els.syncStatusPill.classList.add("is-live");
    if (mode === "preview") els.syncStatusPill.classList.add("is-preview");
    els.syncStatusText.textContent = text;
  }

  async function loadSlotsForDate(dateKey) {
    const srv = getService(state.selectedServiceId);
    els.selectedDateLabel.textContent = formatDateLong(dateKey);
    els.slotsGrid.innerHTML = `<p class="slots-empty">Consultando horarios disponibles…</p>`;

    let slots = [];

    if (state.isLiveCalendar) {
      try {
        const cacheKey = `${dateKey}|${srv.durationMinutes}`;
        let data;
        if (state.availabilityCache.has(cacheKey)) {
          data = state.availabilityCache.get(cacheKey);
        } else {
          const url = `${CONFIG.calendarScriptUrl}?action=availability&date=${encodeURIComponent(dateKey)}&duration=${srv.durationMinutes}`;
          const res = await fetch(url, { method: "GET", cache: "no-store" });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          data = await res.json();
          if (data && data.ok) {
            state.availabilityCache.set(cacheKey, data);
          }
        }

        if (data && data.ok && Array.isArray(data.slots)) {
          slots = data.slots;
          renderSyncStatus("live", "Agenda sincronizada en vivo");
          els.slotsMeta.textContent = "Disponibilidad real de Google Calendar";
        } else {
          throw new Error("Respuesta inválida del servidor de calendario");
        }
      } catch (err) {
        console.warn("No se pudo leer Google Calendar en vivo:", err);
        slots = generateLocalSlots(dateKey, srv.durationMinutes);
        renderSyncStatus("preview", "Sin conexión al calendario — mostrando horario base");
        els.slotsMeta.textContent = "Confirmaremos tu horario por WhatsApp";
      }
    } else {
      slots = generateLocalSlots(dateKey, srv.durationMinutes);
      renderSyncStatus("preview", "Horario base activo · Conecta Google Apps Script para sincronización automática");
      els.slotsMeta.textContent = "Hora del centro (CDMX / GDL) · Incluye invitación a Google Calendar";
    }

    if (!slots.length) {
      els.slotsGrid.innerHTML = `<p class="slots-empty">No hay turnos configurados para este día. Elige otra fecha.</p>`;
      return;
    }

    const anyOpen = slots.some((s) => s.available);
    if (!anyOpen) {
      els.slotsGrid.innerHTML = `<p class="slots-empty">Todos los horarios de este día ya están ocupados o pasaron. Prueba con otro día.</p>`;
      return;
    }

    els.slotsGrid.innerHTML = slots
      .map(
        (slot) => `
        <button type="button" class="slot-btn ${state.selectedTime === slot.time ? "is-selected" : ""}" data-time="${escapeHtml(slot.time)}" ${slot.available ? "" : "disabled"}>
          ${escapeHtml(slot.time)}
        </button>`
      )
      .join("");

    els.slotsGrid.querySelectorAll("[data-time]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedTime = btn.getAttribute("data-time");
        els.slotsGrid.querySelectorAll(".slot-btn").forEach((b) => b.classList.remove("is-selected"));
        btn.classList.add("is-selected");
        updateSummaryDateTime();
        showFormError("");
      });
    });
  }

  /* ============================================================
     GENERADORES DE WHATSAPP, GOOGLE CALENDAR E .ICS
     ============================================================ */
  function buildGoogleCalendarDate(dateKey, timeHHMM) {
    const [y, m, d] = dateKey.split("-");
    const [hh, mm] = timeHHMM.split(":");
    return `${y}${m}${d}T${hh}${mm}00`;
  }

  function addMinutesToDateTime(dateKey, timeHHMM, minutesToAdd) {
    const dt = parseDateKey(dateKey);
    const [hh, mm] = timeHHMM.split(":").map(Number);
    dt.setHours(hh, mm + minutesToAdd, 0, 0);
    return {
      dateKey: toDateKey(dt),
      time: `${pad(dt.getHours())}:${pad(dt.getMinutes())}`
    };
  }

  function buildWhatsappUrl(booking) {
    const lines = [
      `Hola Ing. Christian Reyes, agendé una cita desde tu página web:`,
      ``,
      `*Folio:* ${booking.folio}`,
      `*Servicio:* ${booking.serviceName} (${booking.priceLabel})`,
      `*Fecha:* ${formatDateLong(booking.date)}`,
      `*Hora:* ${booking.time} hrs`,
      `*Modalidad:* ${booking.modality}`,
      `*Equipo / SO:* ${booking.device}`,
      `*Cliente:* ${booking.name}`,
      `*Teléfono:* ${booking.phone}`
    ];
    if (booking.zone) lines.push(`*Colonia / referencia:* ${booking.zone}`);
    if (booking.email) lines.push(`*Correo:* ${booking.email}`);
    if (booking.notes) lines.push(`*Detalles:* ${booking.notes}`);
    return `https://wa.me/${CONFIG.brand.whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
  }

  function buildGoogleCalendarUrl(booking) {
    const end = addMinutesToDateTime(booking.date, booking.time, booking.durationMinutes || 60);
    const startStr = buildGoogleCalendarDate(booking.date, booking.time);
    const endStr = buildGoogleCalendarDate(end.dateKey, end.time);
    const title = `Cita TI: ${booking.serviceName} — ${booking.name}`;
    const details = [
      `Folio: ${booking.folio}`,
      `Servicio: ${booking.serviceName} (${booking.priceLabel})`,
      `Modalidad: ${booking.modality}`,
      `Equipo / SO: ${booking.device}`,
      `Cliente: ${booking.name}`,
      `Teléfono / WhatsApp: ${booking.phone}`,
      booking.email ? `Correo: ${booking.email}` : null,
      booking.notes ? `Notas: ${booking.notes}` : null,
      ``,
      `Ing. Christian Reyes — ${CONFIG.brand.phoneDisplay} / ${CONFIG.brand.email}`
    ]
      .filter(Boolean)
      .join("\n");

    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: title,
      dates: `${startStr}/${endStr}`,
      ctz: CONFIG.brand.timezone,
      details,
      location: booking.modality
    });

    // Si aún no está conectado el Apps Script, invitar directamente al correo del calendario

    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  function downloadIcsFile(booking) {
    const end = addMinutesToDateTime(booking.date, booking.time, booking.durationMinutes || 60);
    const startStr = buildGoogleCalendarDate(booking.date, booking.time);
    const endStr = buildGoogleCalendarDate(end.dateKey, end.time);
    const esc = (s) =>
      String(s || "")
        .replace(/\\/g, "\\\\")
        .replace(/;/g, "\\;")
        .replace(/,/g, "\\,")
        .replace(/\r?\n/g, "\\n");

    const description = [
      `Folio: ${booking.folio}`,
      `Servicio: ${booking.serviceName} (${booking.priceLabel})`,
      `Modalidad: ${booking.modality}`,
      `Equipo / SO: ${booking.device}`,
      `Cliente: ${booking.name} (${booking.phone})`,
      booking.notes ? `Notas: ${booking.notes}` : null,
      `Contacto técnico: ${CONFIG.brand.phoneDisplay} / ${CONFIG.brand.email}`
    ]
      .filter(Boolean)
      .join("\n");

    const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Christian Reyes Soporte TI//Citas//ES",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VTIMEZONE",
      "TZID:America/Mexico_City",
      "BEGIN:STANDARD",
      "DTSTART:19700101T000000",
      "TZOFFSETFROM:-0600",
      "TZOFFSETTO:-0600",
      "TZNAME:CST",
      "END:STANDARD",
      "END:VTIMEZONE",
      "BEGIN:VEVENT",
      `UID:${booking.folio}@christian-reyes-ti`,
      `DTSTAMP:${stamp}`,
      `DTSTART;TZID=America/Mexico_City:${startStr}`,
      `DTEND;TZID=America/Mexico_City:${endStr}`,
      `SUMMARY:${esc(`Cita TI: ${booking.serviceName}`)}`,
      `DESCRIPTION:${esc(description)}`,
      `LOCATION:${esc(booking.modality)}`,
      "BEGIN:VALARM",
      "TRIGGER:-PT30M",
      "ACTION:DISPLAY",
      "DESCRIPTION:Recordatorio de cita con Ing. Christian Reyes",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cita-${booking.folio.toLowerCase()}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("Archivo de calendario (.ics) descargado");
  }

  /* ============================================================
     ENVÍO DEL FORMULARIO DE CITA
     ============================================================ */
  function generateFolio() {
    const num = Math.floor(1000 + Math.random() * 9000);
    return `CR-${num}`;
  }

  function renderConfirmation(booking) {
    els.confFolio.textContent = `Folio: ${booking.folio}`;
    if (booking.syncedToCalendar) {
      els.confTitle.textContent = "¡Cita confirmada y agregada al calendario!";
      els.confSubtitle.textContent = "Tu horario ya quedó registrado automáticamente en el calendario del Ing. Christian Reyes. También puedes enviarla por WhatsApp o guardarla en tu propio calendario.";
    } else {
      els.confTitle.textContent = "¡Solicitud de cita lista!";
      els.confSubtitle.textContent = "Envía tu confirmación por WhatsApp a Christian Reyes TI o guarda la cita en tu propio calendario.";
    }

    els.confDetails.innerHTML = `
      <div><strong>Servicio</strong>${escapeHtml(booking.serviceName)}</div>
      <div><strong>Tarifa estimada</strong>${escapeHtml(booking.priceLabel)}</div>
      <div><strong>Fecha</strong>${escapeHtml(formatDateLong(booking.date))}</div>
      <div><strong>Horario</strong>${escapeHtml(booking.time)} hrs (${escapeHtml(formatTime12h(booking.time))})</div>
      <div><strong>Modalidad</strong>${escapeHtml(booking.modality)}</div>
      <div><strong>Equipo / SO</strong>${escapeHtml(booking.device)}</div>
      <div><strong>Cliente</strong>${escapeHtml(booking.name)}</div>
      <div><strong>Teléfono</strong>${escapeHtml(booking.phone)}</div>
    `;

    els.confWhatsappBtn.href = buildWhatsappUrl(booking);
    els.confGcalBtn.href = buildGoogleCalendarUrl(booking);
    els.confIcsBtn.onclick = () => downloadIcsFile(booking);

    document.querySelector(".booking-shell").classList.add("hidden");
    els.confirmationCard.classList.remove("hidden");
    els.confirmationCard.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function normalizarTelefonoMX(valor) {
    let digitos = String(valor || "").replace(/\D/g, "");
    if (digitos.startsWith("52") && digitos.length === 12) digitos = digitos.slice(2);
    if (digitos.startsWith("521") && digitos.length === 13) digitos = digitos.slice(3);
    return digitos;
  }

  function esTelefonoMXValido(valor) {
    return /^[2-9]\d{9}$/.test(normalizarTelefonoMX(valor));
  }

  async function handleBookingSubmit(event) {
    event.preventDefault();
    if (state.isSubmitting) return;
    showFormError("");

    const service = getService(state.selectedServiceId);
    const name = document.getElementById("clientName").value.trim();
    const phone = document.getElementById("clientPhone").value.trim();
    const email = document.getElementById("clientEmail").value.trim();
    const device = document.getElementById("deviceType").value;
    const notes = document.getElementById("clientNotes").value.trim();
    const modalityEl = document.querySelector('input[name="modality"]:checked');
    const modality = modalityEl ? modalityEl.value : "Presencial / Entrega de equipo";
    const zone = modality === "A domicilio" ? document.getElementById("clientZone").value.trim() : "";

    if (!state.selectedDate) {
      showFormError("Por favor selecciona una fecha en el calendario.");
      return;
    }
    if (!state.selectedTime) {
      showFormError("Por favor selecciona un horario disponible.");
      return;
    }
    if (name.length < 2) {
      showFormError("Ingresa tu nombre y un apellido.");
      document.getElementById("clientName").focus();
      return;
    }
    if (!els.privacyConsent.checked) {
      showFormError("Acepta el aviso de privacidad para confirmar y agendar tu cita.");
      els.privacyConsent.focus();
      return;
    }
    if (modality === "A domicilio" && zone.length < 3) {
      showFormError("Escribe tu colonia y una referencia breve para el servicio a domicilio.");
      document.getElementById("clientZone").focus();
      return;
    }
    if (!esTelefonoMXValido(phone)) {
      showFormError("Escribe tu WhatsApp a 10 dígitos, por ejemplo 33 1234 5678.");
      document.getElementById("clientPhone").focus();
      return;
    }

    const booking = {
      folio: generateFolio(),
      serviceId: service.id,
      serviceName: service.name,
      priceLabel: effectivePriceLabel(service, modality),
      durationMinutes: service.durationMinutes,
      date: state.selectedDate,
      time: state.selectedTime,
      name,
      phone: normalizarTelefonoMX(phone),
      email,
      device,
      modality,
      zone,
      notes,
      privacyConsent: true,
      privacyAcceptedAt: new Date().toISOString(),
      syncedToCalendar: false,
      createdAt: new Date().toISOString()
    };

    state.isSubmitting = true;
    els.submitBookingBtn.disabled = true;
    els.submitBookingBtn.textContent = "Registrando cita…";

    try {
      if (state.isLiveCalendar) {
        const res = await fetch(CONFIG.calendarScriptUrl, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({ action: "book", booking })
        });
        const data = await res.json();

        if (!data || !data.ok) {
          if (data && data.code === "SLOT_TAKEN") {
            state.availabilityCache.delete(`${booking.date}|${booking.durationMinutes}`);
            state.selectedTime = null;
            updateSummaryDateTime();
            await loadSlotsForDate(booking.date);
            showFormError("Ese horario se acaba de ocupar. Por favor elige otro disponible.");
            return;
          }
          throw new Error((data && data.error) || "Error al guardar en Google Calendar");
        }

        booking.folio = data.folio || booking.folio;
        booking.syncedToCalendar = true;
        state.availabilityCache.delete(`${booking.date}|${booking.durationMinutes}`);
      }

      saveLocalBooking(booking);
      renderConfirmation(booking);
      showToast(booking.syncedToCalendar ? "Cita guardada en Google Calendar" : "Cita lista para confirmar");
    } catch (err) {
      console.error("Error al agendar:", err);
      // Guardar localmente y dejar al usuario confirmar por WhatsApp / GCal
      saveLocalBooking(booking);
      renderConfirmation(booking);
      showToast("No se pudo sincronizar ahora; envía tu cita por WhatsApp o Google Calendar.");
    } finally {
      state.isSubmitting = false;
      els.submitBookingBtn.disabled = !els.privacyConsent.checked;
      els.submitBookingBtn.textContent = "Confirmar y agendar cita";
    }
  }

  /* ============================================================
     MODAL (MIS CITAS)
     ============================================================ */
  function openModal(id) {
    document.getElementById(id).classList.remove("hidden");
  }

  function closeModal(id) {
    document.getElementById(id).classList.add("hidden");
  }

  function renderMyBookingsModal() {
    const list = loadLocalBookings();
    if (!list.length) {
      els.myBookingsList.innerHTML = `<p class="muted">Aún no has agendado citas desde este dispositivo.</p>`;
      return;
    }

    els.myBookingsList.innerHTML = list
      .map(
        (b, i) => `
        <div class="saved-booking-item">
          <div class="saved-booking-head">
            <strong>${escapeHtml(b.serviceName)}</strong>
            <span>${escapeHtml(b.folio)}</span>
          </div>
          <div class="saved-booking-meta">
            ${escapeHtml(formatDateLong(b.date))} · ${escapeHtml(b.time)} hrs · ${escapeHtml(b.priceLabel)}
          </div>
          <div class="saved-booking-meta">
            ${b.syncedToCalendar ? "Sincronizada en Google Calendar" : "Pendiente de envío / confirmación"}
          </div>
          <div class="saved-booking-actions">
            <a class="btn btn-whatsapp btn-sm" href="${escapeHtml(buildWhatsappUrl(b))}" target="_blank" rel="noopener">WhatsApp</a>
            <a class="btn btn-primary btn-sm" href="${escapeHtml(buildGoogleCalendarUrl(b))}" target="_blank" rel="noopener">Google Calendar</a>
            <button type="button" class="btn btn-outline btn-sm" data-ics-index="${i}">.ics</button>
          </div>
        </div>`
      )
      .join("");

    els.myBookingsList.querySelectorAll("[data-ics-index]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-ics-index"));
        if (list[idx]) downloadIcsFile(list[idx]);
      });
    });
  }

  function cleanupLegacyServiceWorker() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.getRegistrations()
        .then((regs) => regs.forEach((reg) => reg.unregister()))
        .catch(() => {});
    }
    if ("caches" in window) {
      caches.keys()
        .then((keys) => keys.forEach((key) => caches.delete(key)))
        .catch(() => {});
    }
  }

  /* ============================================================
     INICIALIZACIÓN
     ============================================================ */
  function init() {
    els.currentYear.textContent = String(new Date().getFullYear());
    renderServices();
    updateBookingsBadge();

    // Menú móvil
    els.menuToggle.addEventListener("click", () => {
      const open = els.mainNav.classList.toggle("is-open");
      els.menuToggle.setAttribute("aria-expanded", String(open));
    });
    els.mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        els.mainNav.classList.remove("is-open");
        els.menuToggle.setAttribute("aria-expanded", "false");
      });
    });

    // Navegación del calendario
    els.calPrevBtn.addEventListener("click", () => {
      state.viewMonth -= 1;
      if (state.viewMonth < 0) {
        state.viewMonth = 11;
        state.viewYear -= 1;
      }
      renderCalendar();
    });
    els.calNextBtn.addEventListener("click", () => {
      state.viewMonth += 1;
      if (state.viewMonth > 11) {
        state.viewMonth = 0;
        state.viewYear += 1;
      }
      renderCalendar();
    });

    // Seleccionar primera fecha disponible automáticamente
    const initialDate = findFirstAvailableDate();
    if (initialDate) {
      const dt = parseDateKey(initialDate);
      state.viewYear = dt.getFullYear();
      state.viewMonth = dt.getMonth();
      state.selectedDate = initialDate;
      renderCalendar();
      updateSummaryDateTime();
      loadSlotsForDate(initialDate);
    } else {
      renderCalendar();
      renderSyncStatus(state.isLiveCalendar ? "live" : "preview", "Sin fechas próximas configuradas");
    }

    // Formulario
    document.querySelectorAll('input[name="modality"]').forEach((radio) => {
      radio.addEventListener("change", updateServiceSummary);
    });
    els.bookingForm.addEventListener("submit", handleBookingSubmit);
    if (els.privacyConsent) {
      els.submitBookingBtn.disabled = !els.privacyConsent.checked;
      els.privacyConsent.addEventListener("change", () => {
        els.submitBookingBtn.disabled = !els.privacyConsent.checked || state.isSubmitting;
        if (els.privacyConsent.checked) showFormError("");
      });
    }
    els.newBookingBtn.addEventListener("click", () => {
      els.confirmationCard.classList.add("hidden");
      document.querySelector(".booking-shell").classList.remove("hidden");
      els.bookingForm.reset();
      els.serviceSelect.value = state.selectedServiceId;
      state.selectedTime = null;
      updateSummaryDateTime();
      if (state.selectedDate) loadSlotsForDate(state.selectedDate);
      document.getElementById("agendar").scrollIntoView({ behavior: "smooth" });
    });

    // Modales
    els.openMyBookingsBtn.addEventListener("click", () => {
      els.mainNav.classList.remove("is-open");
      renderMyBookingsModal();
      openModal("myBookingsModal");
    });

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.getAttribute("data-close-modal")));
    });
    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) backdrop.classList.add("hidden");
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModal("myBookingsModal");
      }
    });

    // Botón directo del tabulador de recuperación de datos
    const bookRecoveryBtn = document.getElementById("bookRecoveryBtn");
    if (bookRecoveryBtn) {
      bookRecoveryBtn.addEventListener("click", () => {
        state.selectedServiceId = "recuperacion-info";
        els.serviceSelect.value = "recuperacion-info";
        updateServiceSummary();
        document.getElementById("agendar").scrollIntoView({ behavior: "smooth" });
        if (state.selectedDate) {
          loadSlotsForDate(state.selectedDate);
        }
      });
    }

    cleanupLegacyServiceWorker();
  }

  init();
})();
