/**
 * Google Apps Script — Backend GRATIS para Citas y Disponibilidad en Tiempo Real
 * Cuenta de calendario: christian.nanotec@gmail.com
 *
 * INSTRUCCIONES RÁPIDAS:
 * 1. Inicia sesión en Google con la cuenta christian.nanotec@gmail.com
 * 2. Entra a https://script.google.com y crea un "Nuevo proyecto"
 * 3. Borra el código de ejemplo y pega TODO este archivo
 * 4. Ejecuta la función "probarConfiguracion" una vez para conceder permisos de Calendar y Gmail
 * 5. Haz clic en "Implementar" -> "Nueva implementación" -> Tipo: "Aplicación web"
 *    - Ejecutar como: Yo (christian.nanotec@gmail.com)
 *    - Quién tiene acceso: Cualquier usuario
 * 6. Copia la URL que termina en /exec y pégala en config.js -> calendarScriptUrl
 */

const CONFIG = {
  // ID del calendario principal de la cuenta iniciada (christian.nanotec@gmail.com)
  calendarId: "primary",
  // Correo donde también quieres recibir aviso de cada cita nueva (puedes dejar christianolmedo@outlook.com)
  notifyEmail: "christianolmedo@outlook.com",
  // Zona horaria de Guadalajara / CDMX
  timezone: "America/Mexico_City",
  // Horarios de atención por día (0 = Domingo, 1 = Lunes, ..., 6 = Sábado)
  schedule: {
    0: null,
    1: { start: "09:00", end: "19:00" },
    2: { start: "09:00", end: "19:00" },
    3: { start: "09:00", end: "19:00" },
    4: { start: "09:00", end: "19:00" },
    5: { start: "09:00", end: "19:00" },
    6: { start: "10:00", end: "16:00" }
  },
  slotIntervalMinutes: 60,
  minLeadMinutes: 60,
  brandName: "Ing. Christian Reyes — Sistemas y Ciberseguridad",
  brandPhone: "33 1386 1659"
};

/**
 * GET ?action=availability&date=YYYY-MM-DD&duration=60
 * Devuelve los horarios disponibles y ocupados leyendo tu Google Calendar en vivo.
 */
function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    const action = params.action || "ping";

    if (action === "ping") {
      return jsonResponse({ ok: true, service: "CR Citas API", timezone: CONFIG.timezone });
    }

    if (action === "availability") {
      const dateStr = params.date;
      const duration = Math.max(30, Math.min(240, Number(params.duration) || 60));

      if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        return jsonResponse({ ok: false, error: "Fecha inválida. Usa YYYY-MM-DD." });
      }

      const slots = computeAvailableSlots_(dateStr, duration);
      return jsonResponse({ ok: true, date: dateStr, duration, slots });
    }

    return jsonResponse({ ok: false, error: "Acción no reconocida." });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

/**
 * POST { action: "book", booking: { ... } }
 * Verifica que el horario siga libre, crea el evento en christian.nanotec@gmail.com
 * y envía notificación por correo.
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    const raw = (e && e.postData && e.postData.contents) || "{}";
    const payload = JSON.parse(raw);

    if (payload.action !== "book" || !payload.booking) {
      return jsonResponse({ ok: false, error: "Solicitud inválida." });
    }

    const b = payload.booking;
    if (!b.date || !/^\d{4}-\d{2}-\d{2}$/.test(b.date) || !b.time || !/^\d{2}:\d{2}$/.test(b.time)) {
      return jsonResponse({ ok: false, error: "Fecha u hora inválida." });
    }
    if (["2026-12-24", "2026-12-25", "2026-12-26", "2027-01-01"].includes(b.date)) {
      return jsonResponse({ ok: false, error: "Ese día no hay servicio. Elige otra fecha, por favor." });
    }
    if (!b.name || !b.phone) {
      return jsonResponse({ ok: false, error: "Nombre y teléfono son obligatorios." });
    }
    let phoneDigits = String(b.phone).replace(/\D/g, "");
    if (phoneDigits.startsWith("52") && phoneDigits.length === 12) phoneDigits = phoneDigits.slice(2);
    if (phoneDigits.startsWith("521") && phoneDigits.length === 13) phoneDigits = phoneDigits.slice(3);
    if (!/^[2-9]\d{9}$/.test(phoneDigits)) {
      return jsonResponse({ ok: false, error: "Escribe tu WhatsApp a 10 dígitos, por ejemplo 33 1234 5678." });
    }
    b.phone = phoneDigits;
    if (b.privacyConsent !== true) {
      return jsonResponse({ ok: false, error: "Acepta el aviso de privacidad para confirmar y agendar tu cita." });
    }
    if (b.serviceName === "Configuración de red Wi-Fi / módem" && b.modality === "Asistencia remota") {
      return jsonResponse({ ok: false, error: "Este servicio es solo a domicilio." });
    }
    if (b.modality === "A domicilio" && (!b.zone || String(b.zone).trim().length < 3)) {
      return jsonResponse({ ok: false, error: "Escribe tu colonia y una referencia breve para el servicio a domicilio." });
    }
    const privacyAcceptedAt = Utilities.formatDate(new Date(), "America/Mexico_City", "yyyy-MM-dd HH:mm:ss");

    const duration = Math.max(30, Math.min(240, Number(b.durationMinutes) || 60));
    const start = buildLocalDate_(b.date, b.time);
    const end = new Date(start.getTime() + duration * 60 * 1000);

    // Verificar en tiempo real que no haya conflicto (evita citas empalmadas)
    const cal = CalendarApp.getCalendarById(CONFIG.calendarId);
    const conflicts = cal.getEvents(start, end).filter(function (ev) {
      // Ignorar eventos de todo el día solo si quieres permitirlos; aquí sí bloquean
      return true;
    });

    if (conflicts.length > 0) {
      return jsonResponse({
        ok: false,
        code: "SLOT_TAKEN",
        error: "Ese horario acaba de ser reservado. Elige otro horario disponible."
      });
    }

    const folio = b.folio || ("CR-" + Math.floor(1000 + Math.random() * 9000));
    const title = "Cita TI: " + (b.serviceName || "Servicio técnico") + " — " + b.name;
    const description = [
      "Folio: " + folio,
      "Servicio: " + (b.serviceName || ""),
      "Precio estimado: " + (b.priceLabel || ""),
      "Modalidad: " + (b.modality || ""),
      b.zone ? ("Colonia / referencia: " + b.zone) : "",
      "Equipo / SO: " + (b.device || ""),
      "Cliente: " + b.name,
      "Teléfono / WhatsApp: " + b.phone,
      b.email ? ("Correo cliente: " + b.email) : "",
      b.notes ? ("Descripción del problema: " + b.notes) : "",
      "Aviso de privacidad aceptado: Sí — " + privacyAcceptedAt + " (America/Mexico_City)",
      "",
      "Agendada desde la App Web — " + CONFIG.brandName
    ]
      .filter(Boolean)
      .join("\n");

    const options = {
      description: description,
      location: b.modality || "Por confirmar",
      sendInvites: Boolean(b.email)
    };
    if (b.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)) {
      options.guests = b.email;
    }

    const event = cal.createEvent(title, start, end, options);
    // Recordatorio 30 min antes en tu Google Calendar
    event.addPopupReminder(30);
    event.addEmailReminder(60);

    // Aviso adicional a tu correo principal (christianolmedo@outlook.com)
    if (CONFIG.notifyEmail) {
      MailApp.sendEmail({
        to: CONFIG.notifyEmail,
        subject: "Nueva cita agendada [" + folio + "] — " + b.name,
        body: description + "\n\nFecha: " + b.date + "\nHora: " + b.time + " hrs"
      });
    }

    return jsonResponse({
      ok: true,
      folio: folio,
      eventId: event.getId(),
      message: "Cita creada en Google Calendar correctamente."
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
}

/**
 * Calcula los turnos disponibles para una fecha cruzando horario laboral
 * contra eventos existentes en Google Calendar.
 */
function computeAvailableSlots_(dateStr, durationMinutes) {
  const [y, m, d] = dateStr.split("-").map(Number);
  // Usar mediodía local para obtener día de la semana sin desfases
  const dayCheck = new Date(y, m - 1, d, 12, 0, 0);
  const dow = Number(Utilities.formatDate(dayCheck, CONFIG.timezone, "u")) % 7; // 0=Dom, 1=Lun...
  const hours = CONFIG.schedule[dow];
  if (!hours) return [];

  const startDay = buildLocalDate_(dateStr, hours.start);
  const endDay = buildLocalDate_(dateStr, hours.end);

  const cal = CalendarApp.getCalendarById(CONFIG.calendarId);
  const events = cal.getEvents(startDay, endDay);

  const stepMs = CONFIG.slotIntervalMinutes * 60 * 1000;
  const durationMs = durationMinutes * 60 * 1000;
  const minAllowedMs = Date.now() + CONFIG.minLeadMinutes * 60 * 1000;

  const slots = [];
  for (let t = startDay.getTime(); t + durationMs <= endDay.getTime(); t += stepMs) {
    const slotStart = t;
    const slotEnd = t + durationMs;
    const label = Utilities.formatDate(new Date(slotStart), CONFIG.timezone, "HH:mm");

    const isPast = slotStart < minAllowedMs;
    const isBusy = events.some(function (ev) {
      const evStart = ev.getStartTime().getTime();
      const evEnd = ev.getEndTime().getTime();
      return slotStart < evEnd && slotEnd > evStart;
    });

    slots.push({
      time: label,
      available: !isPast && !isBusy
    });
  }
  return slots;
}

/**
 * Construye un Date exacto en America/Mexico_City (UTC-06:00).
 */
function buildLocalDate_(dateStr, timeStr) {
  return new Date(dateStr + "T" + timeStr + ":00-06:00");
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Ejecuta esta función UNA VEZ desde el editor para autorizar acceso a Calendar y correo.
 */
function probarConfiguracion() {
  const cal = CalendarApp.getCalendarById(CONFIG.calendarId);
  Logger.log("Calendario conectado: " + cal.getName());
  const hoy = Utilities.formatDate(new Date(), CONFIG.timezone, "yyyy-MM-dd");
  const slots = computeAvailableSlots_(hoy, 60);
  Logger.log("Turnos calculados para hoy (" + hoy + "): " + JSON.stringify(slots));
}
