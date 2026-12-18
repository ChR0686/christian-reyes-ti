# Guía paso a paso: Publicar tu página web, conectar Google Calendar e instalar la App

Tu sitio web y aplicación de citas (**PWA**) ya están listos en esta carpeta. Funciona en **iPhone, Android, Windows PC y Mac** y es **100% gratuito** de publicar y mantener.

---

## Paso 1: Subir tu página web a internet GRATIS

### Opción A (la más rápida — 2 minutos): Netlify Drop
1. Crea una cuenta gratuita en [https://app.netlify.com](https://app.netlify.com).
2. Ve a [https://app.netlify.com/drop](https://app.netlify.com/drop).
3. **Arrastra esta carpeta completa** (la que contiene `index.html`, `styles.css`, `config.js`, `app.js`, `manifest.json`, `sw.js` e `icons/`).
4. En segundos Netlify te dará un enlace HTTPS gratuito (ej. `https://tu-nombre.netlify.app`).
5. *(Opcional)* En **Site configuration → Change site name** puedes cambiarlo a algo como `christian-reyes-ti.netlify.app`.

### Opción B: GitHub Pages (gratis para siempre)
1. Crea una cuenta en [https://github.com](https://github.com) y crea un repositorio público llamado `christian-reyes-ti`.
2. Sube todos los archivos de esta carpeta al repositorio.
3. Ve a **Settings → Pages → Build and deployment**.
4. En **Source** elige **Deploy from a branch**, selecciona `main` y `/ (root)`, y presiona **Save**.
5. Tu web quedará publicada en `https://TU-USUARIO.github.io/christian-reyes-ti/`.

---

## Paso 2: Conectar las citas y disponibilidad en tiempo real con `christian.nanotec@gmail.com` (GRATIS)

Ya incluí el código listo en `apps-script/Code.gs`. Solo sigue estos pasos una única vez:

1. Inicia sesión en tu navegador con tu cuenta **`christian.nanotec@gmail.com`**.
2. Entra a [https://script.google.com](https://script.google.com) y pulsa **Nuevo proyecto**.
3. Borra el código de ejemplo que aparece y **pega todo el contenido** de `apps-script/Code.gs`.
4. Arriba, en el selector de funciones, elige **`probarConfiguracion`** y presiona **Ejecutar**.
   - Te pedirá permisos de Google Calendar y Gmail: pulsa **Revisar permisos → tu cuenta → Configuración avanzada → Ir al proyecto (no seguro) → Permitir** (es tu propio script privado, no de terceros).
5. Arriba a la derecha, pulsa **Implementar → Nueva implementación**.
6. En el engranaje (tipo), selecciona **Aplicación web**.
7. Configura exactamente así:
   - **Ejecutar como:** `Yo (christian.nanotec@gmail.com)`
   - **Quién tiene acceso:** `Cualquier usuario`
8. Pulsa **Implementar** y **copia la URL** que termina en `/exec`.
9. Abre el archivo `config.js` y pega esa URL en:
   ```js
   calendarScriptUrl: "https://script.google.com/macros/s/TU_CODIGO/exec",
   ```
10. Vuelve a subir la carpeta actualizada a Netlify Drop (o sube el cambio a GitHub).

¡Listo! Desde ese momento:
- La app lee en vivo tus eventos de **`christian.nanotec@gmail.com`** y bloquea automáticamente los horarios ocupados.
- Cada cita nueva se crea directo en tu Google Calendar con recordatorio (30 min popup + 60 min correo), invitación al cliente (si dejó correo) y copia a **`christianolmedo@outlook.com`**.
- Además, el cliente recibe botones para enviarte el folio por **WhatsApp (`33 1386 1659`)** o descargar el evento (`.ics`) para iPhone / Mac / Outlook.

> **Alternativa sin código (opcional):** Si alguna vez prefieres no usar Apps Script, en tu Google Calendar (`christian.nanotec@gmail.com`) puedes crear un **"Calendario de citas" (Appointment Schedule)** gratuito en **Crear → Calendario de citas**. Mientras tanto, esta web ya incluye botones para que el cliente te invite directo por Google Calendar, descargue `.ics` y confirme por WhatsApp.

---

## Paso 3: Abrirla e instalarla como App en cualquier dispositivo

Una vez publicada tu URL HTTPS, compártela por WhatsApp o ponla en tus redes. Cualquiera (y tú mismo) puede instalarla como app:

- **iPhone / iPad (Safari):** Abre la página → toca el icono **Compartir** → **Agregar a inicio** → **Agregar**.
- **Android (Chrome):** Abre la página → toca **Instalar app** (o menú **⋮** → **Agregar a pantalla principal**).
- **Windows PC / Mac (Chrome o Edge):** Abre la página → haz clic en el icono de instalar en la barra de direcciones.
- **Mac (Safari):** Menú **Archivo → Agregar al Dock**.

---

## Paso 4: Cómo cambiar precios, horarios o servicios

Solo edita `config.js`:
- **Precios y servicios:** arreglo `services`.
- **Horarios de atención:** objeto `schedule` (`0` = domingo, `1` = lunes, ..., `6` = sábado).
- **Teléfono, WhatsApp o correos:** objeto `brand`.

Si usas Google Apps Script y cambias tus **horarios**, actualiza también `schedule` dentro de `apps-script/Code.gs` y crea una **nueva versión** en **Implementar → Administrar implementaciones**.
