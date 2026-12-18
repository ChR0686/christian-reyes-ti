/**
 * Configuración central de la página y app de citas
 * Ing. en Sistemas y Ciberseguridad — Christian Reyes
 *
 * Para actualizar precios, horarios o conectar Google Calendar,
 * edita únicamente este archivo.
 */
window.SITE_CONFIG = {
  brand: {
    name: "Christian Reyes",
    shortName: "CR Soporte TI",
    title: "Ingeniero en Sistemas y Ciberseguridad",
    tagline: "Soporte técnico profesional, recuperación de equipos y seguridad de redes para Windows, macOS, Android e iOS.",
    phoneRaw: "3313861659",
    phoneDisplay: "33 1386 1659",
    whatsappNumber: "523313861659", // Código de país 52 (México) + 10 dígitos
    email: "christianolmedo@outlook.com",
    calendarEmail: "christian.nanotec@gmail.com",
    currency: "MXN",
    locale: "es-MX",
    timezone: "America/Mexico_City"
  },

  /**
   * URL de tu aplicación web de Google Apps Script (archivo apps-script/Code.gs).
   * Cuando la pegues aquí, la app leerá la disponibilidad REAL de
   * christian.nanotec@gmail.com y agendará las citas automáticamente en tu calendario.
   *
   * Ejemplo:
   * calendarScriptUrl: "https://script.google.com/macros/s/AKfycb.../exec"
   */
  calendarScriptUrl: "",

  /**
   * Opcional: si prefieres abrir también un enlace de "Calendario de citas"
   * nativo de Google Calendar, pégalo aquí (se deja vacío si usas Apps Script).
   */
  googleAppointmentUrl: "",

  /**
   * Horarios de atención para citas (hora local America/Mexico_City).
   * 0 = Domingo, 1 = Lunes, ..., 6 = Sábado.
   * Usa null para días cerrados.
   */
  schedule: {
    0: null, // Domingo cerrado (cambia a { start: "10:00", end: "15:00" } si atiendes)
    1: { start: "09:00", end: "19:00" },
    2: { start: "09:00", end: "19:00" },
    3: { start: "09:00", end: "19:00" },
    4: { start: "09:00", end: "19:00" },
    5: { start: "09:00", end: "19:00" },
    6: { start: "10:00", end: "16:00" }
  },

  /**
   * Intervalo entre turnos disponibles (minutos) y anticipación mínima (minutos).
   */
  slotIntervalMinutes: 60,
  minLeadMinutes: 60,
  maxDaysAhead: 45,

  /**
   * Catálogo de servicios y precios oficiales (MXN).
   */
  services: [
    {
      id: "win11-office",
      name: "Instalación Windows 11 y Office",
      shortName: "Windows 11 + Office",
      price: 600,
      priceLabel: "$600 MXN",
      priceNote: "Pago único por equipo",
      durationMinutes: 90,
      icon: "monitor",
      platforms: ["Windows"],
      featured: true,
      description: "Instalación limpia o actualización de sistema operativo Windows 11, controladores esenciales y paquetería Office lista para trabajar."
    },
    {
      id: "actualizacion-so",
      name: "Actualización de cualquier sistema operativo",
      shortName: "Actualización de SO",
      price: 200,
      priceLabel: "$200 MXN",
      priceNote: "Por equipo o dispositivo",
      durationMinutes: 60,
      icon: "refresh",
      platforms: ["Windows", "macOS", "Android", "iOS"],
      featured: true,
      description: "Actualización segura de Windows, macOS, Android o iOS con parches de seguridad recientes y verificación de estabilidad."
    },
    {
      id: "recuperacion-info",
      name: "Recuperación de información",
      shortName: "Recuperación de datos",
      price: 200,
      priceLabel: "Desde $200 MXN",
      priceNote: "Cobro por giga (GB) recuperado",
      durationMinutes: 60,
      icon: "database",
      platforms: ["Windows", "macOS", "Android", "iOS"],
      featured: true,
      description: "Diagnóstico y rescate de archivos eliminados, particiones dañadas o dispositivos con fallos. El total se calcula según los GB recuperados."
    },
    {
      id: "asesoria-tecnica",
      name: "Asesoría técnica y ciberseguridad",
      shortName: "Asesoría técnica",
      price: 200,
      priceLabel: "$200 MXN / hora",
      priceNote: "Presencial o remota",
      durationMinutes: 60,
      icon: "shield",
      platforms: ["Windows", "macOS", "Android", "iOS"],
      featured: true,
      description: "Orientación personalizada sobre protección de cuentas, prevención de amenazas, respaldo de datos, rendimiento y seguridad digital."
    },
    {
      id: "red-wifi-modem",
      name: "Configuración de red Wi-Fi / módem",
      shortName: "Red Wi-Fi / módem",
      price: 100,
      priceLabel: "$100 MXN",
      priceNote: "Configuración y seguridad",
      durationMinutes: 60,
      icon: "wifi",
      platforms: ["Redes", "Módem", "Router"],
      featured: true,
      description: "Optimización de red doméstica o de oficina, cambio de contraseñas seguras, cifrado WPA2/WPA3 y protección contra accesos no autorizados."
    },
    {
      id: "recuperacion-so",
      name: "Recuperación de sistemas operativos",
      shortName: "Recuperación de SO",
      price: null,
      priceLabel: "Cotizar",
      priceNote: "Según diagnóstico del equipo",
      durationMinutes: 90,
      icon: "wrench",
      platforms: ["Windows", "macOS", "Android", "iOS"],
      featured: false,
      description: "Reparación de arranque, restauración de fábrica, solución de errores críticos o bloqueos de sistema en computadoras y dispositivos móviles."
    },
    {
      id: "apps-antivirus",
      name: "Instalación de aplicaciones y antivirus",
      shortName: "Apps y antivirus",
      price: null,
      priceLabel: "Cotizar",
      priceNote: "Según software requerido",
      durationMinutes: 60,
      icon: "layers",
      platforms: ["Windows", "macOS", "Android", "iOS"],
      featured: false,
      description: "Instalación y configuración de aplicaciones esenciales, herramientas de oficina y soluciones antivirus para mantener tus dispositivos protegidos."
    }
  ]
};
