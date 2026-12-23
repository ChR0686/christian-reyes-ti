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
    currency: "MXN",
    locale: "es-MX",
    timezone: "America/Mexico_City"
  },

  /**
   * URL de tu aplicación web de Google Apps Script (archivo apps-script/Code.gs).
   * Conectada en vivo al calendario del negocio.
   */
calendarScriptUrl: "https://script.google.com/macros/s/AKfycbwnbjk5138g7iSRc_FqjklvE27Jzk3RZ7HRaG-AQ2kquG9Ik9BFEq1VhsWlR-l9EWyP-w/exec",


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
  /**
   * Fechas cerradas por vacaciones o días festivos (YYYY-MM-DD).
   * Esos días no se pueden elegir en el calendario de citas.
   */
  closedDates: ["2026-12-24", "2026-12-25", "2026-12-26", "2027-01-01"],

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
      description: "Instalación limpia de sistema operativo Windows 11, controladores esenciales y paquetería de oficina lista para trabajar: Office con tu licencia, o LibreOffice/OpenOffice original incluido sin costo.",
      extras: [
        { name: "Respaldo y restauración de tus archivos", priceLabel: "Incluido" },
        { name: "Servicio a domicilio en la zona", priceLabel: "Incluido" },
        { name: "LibreOffice/OpenOffice original (gratuito)", priceLabel: "Incluido" }
      ],
      finePrint: "* El precio es por el servicio de instalación. Las licencias originales de Windows 11 y Microsoft Office debe proporcionarlas el cliente; no están incluidas. LibreOffice/OpenOffice original va incluido sin costo. Ver condiciones y precios oficiales al final de la página."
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
      price: 350,
      priceLabel: "Desde $350 MXN",
      priceNote: "Por capacidad (no por MB)",
      durationMinutes: 60,
      icon: "database",
      platforms: ["USB / SD", "HDD / SSD", "Windows", "macOS"],
      featured: true,
      description: "Recuperación lógica básica de archivos borrados, papelera vaciada, formato rápido o particiones dañadas con herramientas gratuitas como Autopsy, Recuva, PhotoRec y TestDisk. Diagnóstico opcional ($200–$300 MXN) abonable al total."
    },
    {
      id: "asesoria-tecnica",
      name: "Asesoría técnica y ciberseguridad",
      shortName: "Asesoría técnica",
      price: 300,
      priceLabel: "$300 MXN / hora",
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
      price: 250,
      priceLabel: "$250 MXN",
      priceNote: "Servicio a domicilio",
      homeOnly: true,
      durationMinutes: 60,
      icon: "wifi",
      platforms: ["Redes", "Módem", "Router"],
      featured: true,
      description: "Optimización de red doméstica o de oficina, cambio de contraseñas seguras, cifrado WPA2/WPA3 y protección contra accesos no autorizados. * Incluye explicación y buenas prácticas, consejos de seguridad."
    },
    {
      id: "recuperacion-so",
      name: "Recuperación de sistemas operativos",
      shortName: "Recuperación de SO",
      price: 300,
      priceLabel: "Desde $300 MXN",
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
      price: 200,
      priceLabel: "Desde $200 MXN",
      priceNote: "Según software requerido",
      durationMinutes: 60,
      icon: "layers",
      platforms: ["Windows", "macOS", "Android", "iOS"],
      featured: false,
      description: "Instalación y configuración de aplicaciones esenciales, herramientas de oficina y soluciones antivirus para mantener tus dispositivos protegidos."
    }
  ]
};
