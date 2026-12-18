/**
 * @file invitation-core.js
 * @description Motor central para la lógica interactiva de las invitaciones Invitta.
 * Maneja la lectura de parámetros URL, control de audio, animaciones de scroll,
 * cuenta regresiva y procesamiento del formulario RSVP (con localStorage y Webhooks).
 *
 * Requiere que se defina globalmente el objeto `INVITATION_CONFIG` antes de su ejecución.
 */

document.addEventListener("DOMContentLoaded", () => {
  // Inicialización de iconos
  if (window.lucide) lucide.createIcons();

  // 1. Configuración de datos del evento (Obtenidos de INVITATION_CONFIG o URL)
  const urlParams = new URLSearchParams(window.location.search);
  const planActivo = (
    urlParams.get("plan") || INVITATION_CONFIG.plan
  ).toLowerCase();

  const rawPases = parseInt(urlParams.get("pases"), 10);
  const pasesMaximos = !isNaN(rawPases) && rawPases > 0 ? rawPases : 2;

  const rawInvitado = urlParams.get("invitado") || "";
  let nombreInvitadoURL = rawInvitado.replace(/\+/g, " ").trim();
  try {
    nombreInvitadoURL = decodeURIComponent(nombreInvitadoURL).trim();
  } catch {
    // Mantener valor ya decodificado por URLSearchParams si contiene '%' literal
  }

  // Variables para referenciar elementos del DOM
  const planBadge = document.getElementById("planBadge");
  const mensajeEsencial = document.getElementById("mensaje-esencial");
  const mensajeVip = document.getElementById("mensaje-vip");
  const galeriaBadge = document.getElementById("galeria-badge");
  const galeriaVipExtra = document.getElementById("galeria-vip-extra");
  const featureItinerario = document.getElementById("feature-itinerario");
  const featurePadrinos = document.getElementById("feature-padrinos");
  const featureHoteles = document.getElementById("feature-hoteles");
  const featurePases = document.getElementById("feature-pases");
  const featureNoNinos = document.getElementById("feature-no-ninos");
  const personalizedTicketBadge = document.getElementById(
    "personalizedTicketBadge",
  );
  const bgMusic = document.getElementById("bgMusic");

  // Elementos del formulario RSVP
  const guestNameInput = document.getElementById("guestName");
  const guestNameError = document.getElementById("guestNameError");
  const assignedTicketsText = document.getElementById("assignedTicketsText");
  const guestTicketsSelect = document.getElementById("guestTickets");
  const sendBtn = document.getElementById("sendWhatsAppRSVP");
  const rsvpCardContainer = document.getElementById("rsvpCardContainer");

  // Control de audio
  const envelopeScreen = document.getElementById("envelopeScreen");
  const unsealBtn = document.getElementById("unsealBtn");
  const invitationContent = document.getElementById("invitationContent");
  const toggleMusicBtn = document.getElementById("toggleMusicBtn");
  const musicStatusText = document.getElementById("musicStatusText");

  // ==========================================
  // MÓDULO 1: RENDERIZADO CONDICIONAL (VIP vs Esencial / Módulos opcionales)
  // ==========================================

  // Ocultar sección de no niños si no está activa en la configuración
  if (!INVITATION_CONFIG.soloAdultos && featureNoNinos) {
    featureNoNinos.classList.add("hidden");
  }

  // Renderizar contenido basado en el plan
  if (planActivo === "esencial") {
    if (planBadge)
      planBadge.textContent = INVITATION_CONFIG.isDemo
        ? "Demo: Paquete Esencial"
        : "Nuestra Boda";
    if (mensajeEsencial) mensajeEsencial.classList.remove("hidden");
    if (mensajeVip) mensajeVip.classList.add("hidden");
    if (galeriaBadge) galeriaBadge.textContent = "3 Fotos";
    if (galeriaVipExtra) galeriaVipExtra.classList.add("hidden");
    if (featureItinerario) featureItinerario.classList.add("hidden");
    if (featurePadrinos) featurePadrinos.classList.add("hidden");
    if (featureHoteles) featureHoteles.classList.add("hidden");
    if (featurePases) featurePases.classList.add("hidden");
    if (personalizedTicketBadge)
      personalizedTicketBadge.classList.add("hidden");
  } else {
    // Modo VIP
    if (planBadge)
      planBadge.textContent = INVITATION_CONFIG.isDemo
        ? "Demo: Paquete Signature VIP"
        : "Invitación Especial";
    if (mensajeEsencial) mensajeEsencial.classList.add("hidden");
    if (mensajeVip) mensajeVip.classList.remove("hidden");
    if (galeriaBadge) galeriaBadge.textContent = "Álbum Completo";
    if (galeriaVipExtra) galeriaVipExtra.classList.remove("hidden");
    if (featureItinerario) featureItinerario.classList.remove("hidden");
    if (featurePadrinos) featurePadrinos.classList.remove("hidden");
    if (featureHoteles) featureHoteles.classList.remove("hidden");
    if (featurePases) featurePases.classList.remove("hidden");
    if (personalizedTicketBadge)
      personalizedTicketBadge.classList.remove("hidden");
  }

  // ==========================================
  // MÓDULO 2: PRELLENADO DE FORMULARIO Y PASES
  // ==========================================
  if (nombreInvitadoURL && guestNameInput) {
    guestNameInput.value = nombreInvitadoURL;
  }

  if (assignedTicketsText) {
    assignedTicketsText.textContent =
      pasesMaximos === 1 ? "1 lugar individual" : `${pasesMaximos} lugares`;
  }

  if (guestTicketsSelect) {
    guestTicketsSelect.innerHTML = ""; // Limpiar
    for (let i = 1; i <= pasesMaximos; i++) {
      const opt = document.createElement("option");
      opt.value = i;
      opt.textContent =
        i === 1 ? "1 Persona (Pase Individual)" : `${i} Personas`;
      if (i === pasesMaximos) opt.selected = true; // Seleccionar el máximo por defecto
      guestTicketsSelect.appendChild(opt);
    }
  }

  // ==========================================
  // MÓDULO 3: CONTROLADOR DE AUDIO Y SOBRE VIRTUAL
  // ==========================================
  if (unsealBtn) {
    unsealBtn.addEventListener("click", () => {
      const customDelay = parseInt(
        envelopeScreen && envelopeScreen.dataset
          ? envelopeScreen.dataset.unsealDelay
          : "",
        10,
      );
      const totalDelay =
        !isNaN(customDelay) && customDelay > 500 ? customDelay : 500;
      const fadeStartDelay =
        totalDelay > 500 ? Math.max(0, totalDelay - 450) : 0;

      envelopeScreen.classList.add("pointer-events-none");
      if (fadeStartDelay === 0) {
        envelopeScreen.classList.add("opacity-0");
      } else {
        setTimeout(() => {
          envelopeScreen.classList.add("opacity-0");
        }, fadeStartDelay);
      }

      if (bgMusic) {
        if (totalDelay > 500) {
          // Desbloquea y precarga el audio en silencio dentro del gesto del usuario
          // (requisito estricto de Safari iOS) para que comience a sonar desde 0:00
          // exactamente cuando se muestre toda la invitación.
          bgMusic.muted = true;
          bgMusic.volume = 0;
          bgMusic
            .play()
            .catch((err) => console.log("Audio esperando interacción:", err));
        } else {
          bgMusic.muted = false;
          bgMusic.volume = 0.6;
          bgMusic
            .play()
            .catch((err) => console.log("Audio esperando interacción:", err));
        }
      }

      setTimeout(() => {
        envelopeScreen.classList.add("hidden");
        if (invitationContent) invitationContent.classList.remove("hidden");
        window.scrollTo({ top: 0, behavior: "instant" });
        initScrollReveal(); // Iniciar animaciones de scroll

        if (bgMusic && totalDelay > 500) {
          try {
            bgMusic.currentTime = 0;
          } catch {
            // Ignorar si aún no está listo para seek
          }
          bgMusic.muted = false;
          bgMusic.volume = 0.6;
          if (bgMusic.paused) {
            bgMusic
              .play()
              .catch((err) => console.log("Audio esperando interacción:", err));
          }
        }
      }, totalDelay);
    });
  }

  if (toggleMusicBtn && bgMusic) {
    toggleMusicBtn.addEventListener("click", () => {
      if (bgMusic.paused) {
        bgMusic.play();
        if (musicStatusText) musicStatusText.textContent = "Música";
        toggleMusicBtn.classList.remove("opacity-50");
      } else {
        bgMusic.pause();
        if (musicStatusText) musicStatusText.textContent = "Silencio";
        toggleMusicBtn.classList.add("opacity-50");
      }
    });
  }

  // ==========================================
  // MÓDULO 4: ANIMACIONES AL HACER SCROLL
  // ==========================================
  function initScrollReveal() {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -30px 0px",
      },
    );

    document
      .querySelectorAll(".reveal")
      .forEach((el) => revealObserver.observe(el));
  }

  // ==========================================
  // MÓDULO 5: CUENTA REGRESIVA
  // ==========================================
  const weddingDate = new Date(INVITATION_CONFIG.fechaEvento).getTime();
  const daysEl = document.getElementById("countdown-days");
  const hoursEl = document.getElementById("countdown-hours");
  const minutesEl = document.getElementById("countdown-minutes");
  const secondsEl = document.getElementById("countdown-seconds");

  function updateCountdown() {
    if (!daysEl) return; // Si no hay contador en la página, salir

    const now = new Date().getTime();
    const distance = weddingDate - now;

    if (distance <= 0) {
      daysEl.textContent = "00";
      hoursEl.textContent = "00";
      minutesEl.textContent = "00";
      secondsEl.textContent = "00";
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor(
      (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
    );
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    daysEl.textContent = String(days).padStart(2, "0");
    hoursEl.textContent = String(hours).padStart(2, "0");
    minutesEl.textContent = String(minutes).padStart(2, "0");
    secondsEl.textContent = String(seconds).padStart(2, "0");
  }

  updateCountdown(); // Ejecutar inmediatamente
  setInterval(updateCountdown, 1000); // Actualizar cada segundo

  // ==========================================
  // MÓDULO 6: RSVP, LOCALSTORAGE Y WHATSAPP (MOBILE-SAFE)
  // ==========================================

  // Helpers seguros para localStorage (evitan errores en Safari privado / WebViews)
  function safeStorageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignorar en navegadores con almacenamiento restringido
    }
  }

  function safeStorageRemove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignorar en navegadores con almacenamiento restringido
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function isMobileDevice() {
    return (
      /Android|iPhone|iPad|iPod|IEMobile|Opera Mini|Mobile|Windows Phone/i.test(
        navigator.userAgent,
      ) ||
      (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent))
    );
  }

  function buildWhatsAppUrl(text) {
    const cleanPhone = (INVITATION_CONFIG.telefonoWhatsApp || "").replace(
      /\D/g,
      "",
    );
    const encodedText = encodeURIComponent(text);
    // api.whatsapp.com/send evita el salto extra de redirección de wa.me en WebViews móviles
    return cleanPhone
      ? `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodedText}`
      : `https://api.whatsapp.com/send?text=${encodedText}`;
  }

  function openWhatsApp(waUrl) {
    if (isMobileDevice()) {
      // En móviles (Safari iOS, Android, WebViews de Facebook/Instagram/WhatsApp),
      // window.open('_blank') suele ser bloqueado como pop-up. Navegar en la misma
      // pestaña activa directamente la app de WhatsApp.
      window.location.href = waUrl;
      return;
    }

    // En escritorio abrimos en nueva pestaña (sin 'noopener' en features porque
    // el estándar hace que window.open retorne null aunque sí abra la pestaña).
    const popup = window.open(waUrl, "_blank");
    if (popup && !popup.closed) {
      try {
        popup.opener = null;
      } catch {
        // Ignorar restricciones de origen
      }
      return;
    }
    window.location.href = waUrl;
  }

  function getSavedConfirmation() {
    const raw = safeStorageGet(INVITATION_CONFIG.storageKey);
    if (!raw) return null;
    if (raw === "true") {
      return { confirmed: true };
    }
    try {
      const parsed = JSON.parse(raw);
      return parsed && parsed.confirmed ? parsed : null;
    } catch {
      return null;
    }
  }

  // Limpiar claves antiguas si se configuró un "borrón y cuenta nueva"
  if (Array.isArray(INVITATION_CONFIG.legacyStorageKeys)) {
    INVITATION_CONFIG.legacyStorageKeys.forEach((oldKey) => {
      if (oldKey && oldKey !== INVITATION_CONFIG.storageKey) {
        safeStorageRemove(oldKey);
      }
    });
  }

  // Permitir reinicio manual por URL (?reset=1) o en modo Demo
  if (
    urlParams.get("reset") === "1" ||
    (INVITATION_CONFIG.isDemo && INVITATION_CONFIG.clearStorageOnLoad)
  ) {
    safeStorageRemove(INVITATION_CONFIG.storageKey);
    // Limpiar ?reset=1 de la URL tras aplicarlo para que al volver de WhatsApp
    // o recargar la página no vuelva a borrar la nueva confirmación.
    if (
      urlParams.get("reset") === "1" &&
      window.history &&
      window.history.replaceState
    ) {
      const cleanParams = new URLSearchParams(window.location.search);
      cleanParams.delete("reset");
      const cleanQuery = cleanParams.toString();
      const cleanUrl = `${window.location.pathname}${cleanQuery ? `?${cleanQuery}` : ""}${window.location.hash}`;
      window.history.replaceState({}, "", cleanUrl);
    }
  }

  // Envolver los elementos originales del formulario para poder ocultarlos/mostrarlos
  // sin destruir el DOM ni recargar la página (mantiene la música y evita volver al sobre)
  let rsvpFormWrapper = null;
  let rsvpConfirmedWrapper = null;

  if (rsvpCardContainer) {
    rsvpFormWrapper = document.createElement("div");
    rsvpFormWrapper.dataset.rsvpForm = "true";
    const spaceClasses = Array.from(rsvpCardContainer.classList).filter((cls) =>
      cls.startsWith("space-y-"),
    );
    if (spaceClasses.length > 0) {
      rsvpFormWrapper.classList.add(...spaceClasses);
    } else {
      rsvpFormWrapper.classList.add("space-y-5");
    }

    while (rsvpCardContainer.firstChild) {
      rsvpFormWrapper.appendChild(rsvpCardContainer.firstChild);
    }
    rsvpCardContainer.appendChild(rsvpFormWrapper);

    rsvpConfirmedWrapper = document.createElement("div");
    rsvpConfirmedWrapper.dataset.rsvpConfirmed = "true";
    rsvpConfirmedWrapper.classList.add("hidden");
    rsvpConfirmedWrapper.hidden = true;
    rsvpCardContainer.appendChild(rsvpConfirmedWrapper);
  }

  function mostrarFormularioRSVP() {
    safeStorageRemove(INVITATION_CONFIG.storageKey);
    if (rsvpConfirmedWrapper) {
      rsvpConfirmedWrapper.classList.add("hidden");
      rsvpConfirmedWrapper.hidden = true;
      rsvpConfirmedWrapper.innerHTML = "";
    }
    if (rsvpFormWrapper) {
      rsvpFormWrapper.classList.remove("hidden");
      rsvpFormWrapper.hidden = false;
    }
    if (guestNameInput) {
      guestNameInput.classList.remove("border-rose-500", "bg-rose-50/30");
      if (guestNameError) guestNameError.classList.add("hidden");
      guestNameInput.focus();
    }
  }

  // Renderizar vista de confirmación si ya existe en localStorage
  function renderAsistenciaYaConfirmada(savedData = null) {
    if (!rsvpCardContainer || !rsvpConfirmedWrapper) return;

    const data = savedData || getSavedConfirmation() || { confirmed: true };
    const linkTargetAttr = isMobileDevice()
      ? ""
      : 'target="_blank" rel="noopener noreferrer"';

    const waDestino = buildWhatsAppUrl(
      `Hola ${INVITATION_CONFIG.nombrePrincipal}, deseo consultar o modificar los datos de mi confirmación.`,
    );
    const savedWaUrl = data.waUrl || "";

    // 1. Determinar texto de contacto según el tipo de evento (boda | xv | fiesta/graduacion)
    const identificadorEvento = (
      INVITATION_CONFIG.tipoEvento ||
      INVITATION_CONFIG.storageKey ||
      window.location.pathname
    ).toLowerCase();

    const esXV = identificadorEvento.includes("xv");
    const esFiesta =
      identificadorEvento.includes("fiesta") ||
      identificadorEvento.includes("graduacion");

    let textoBotonContacto = "Contactar a los Novios";
    if (esXV) {
      textoBotonContacto = "Contactar con la festejada";
    } else if (esFiesta) {
      textoBotonContacto = "Contactar al responsable";
    }

    // 2. Detectar si el fondo de la tarjeta/página es oscuro o claro para adaptar contraste de letras
    const clasesContenedor = rsvpCardContainer.className || "";
    const clasesBody = document.body.className || "";
    const esTemaCeleste =
      clasesContenedor.includes("sky-") || clasesBody.includes("sky-");
    const esTemaCalido =
      clasesContenedor.includes("amber-") || clasesBody.includes("amber-");

    let esFondoOscuro =
      !clasesContenedor.includes("bg-white") &&
      (clasesBody.includes("text-champagne") ||
        (esXV && !esTemaCeleste && !esTemaCalido) ||
        esFiesta);

    const bgRgb = window
      .getComputedStyle(rsvpCardContainer)
      .backgroundColor.match(/\d+/g);
    if (bgRgb && bgRgb.length >= 3) {
      const [r, g, b] = bgRgb.map(Number);
      const esTransparente = r === 0 && g === 0 && b === 0 && bgRgb[3] === "0";
      if (!esTransparente) {
        const luminancia = (r * 299 + g * 587 + b * 114) / 1000;
        esFondoOscuro = luminancia < 128;
      }
    }

    // 3. Definir paleta de clases según contraste (Fondo Oscuro -> Letras Claras | Fondo Claro -> Letras Oscuras)
    const colorAcento = esTemaCalido
      ? "text-orange-700"
      : esTemaCeleste
        ? "text-sky-700"
        : esXV
          ? "text-roseGold"
          : esFondoOscuro
            ? "text-gold"
            : "text-gold-dark";
    const claseIcono = esFondoOscuro
      ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
      : "bg-emerald-100 text-emerald-600 border-emerald-200";
    const claseTitulo = esFondoOscuro
      ? "text-champagne"
      : esTemaCalido
        ? "text-[#2B140A]"
        : esTemaCeleste
          ? "text-slate-900"
          : "text-wedding-text";
    const claseParrafo = esFondoOscuro
      ? "text-gray-200"
      : esTemaCalido
        ? "text-[#5C3A21]"
        : esTemaCeleste
          ? "text-slate-600"
          : "text-wedding-muted";
    const claseSubtexto = esFondoOscuro
      ? "text-gray-300"
      : esTemaCalido
        ? "text-[#7C5236]"
        : esTemaCeleste
          ? "text-slate-500"
          : "text-wedding-muted";
    const claseSeparador = esFondoOscuro
      ? "border-white/15"
      : esTemaCalido
        ? "border-amber-200"
        : esTemaCeleste
          ? "border-sky-200"
          : "border-wedding-border/60";
    const claseBoton = esFondoOscuro
      ? esXV
        ? "bg-[#221b1d] hover:bg-roseGold/20 text-champagne border-roseGold/40 hover:border-roseGold"
        : "bg-white/10 hover:bg-gold/20 text-champagne border-gold/40 hover:border-gold"
      : esTemaCalido
        ? "bg-[#FFF8EB] hover:bg-amber-100 text-[#2B140A] border-amber-400 hover:border-orange-500"
        : esTemaCeleste
          ? "bg-sky-50 hover:bg-sky-100 text-slate-900 border-sky-300 hover:border-sky-500"
          : "bg-wedding-bg hover:bg-gold/15 text-wedding-text border-wedding-border hover:border-gold";
    const claseIconoWa = esFondoOscuro ? "text-emerald-400" : "text-emerald-600";

    const mensajePrincipal = data.name
      ? `Preparamos la confirmación de <strong>${escapeHtml(data.name)}</strong>. Asegúrate de haber presionado <strong>Enviar</strong> dentro de WhatsApp para completar tu registro.`
      : `Tu confirmación para este evento ha sido preparada en este dispositivo. Asegúrate de haber presionado <strong>Enviar</strong> dentro de WhatsApp para completar tu registro.`;

    const botonReenviarWa = savedWaUrl
      ? `<a
          href="${savedWaUrl}"
          ${linkTargetAttr}
          class="w-full py-3.5 px-5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2 shadow-md transition-all"
        >
          <i data-lucide="message-circle" class="w-4 h-4"></i> Abrir WhatsApp para enviar
        </a>`
      : "";

    if (rsvpFormWrapper) {
      rsvpFormWrapper.classList.add("hidden");
      rsvpFormWrapper.hidden = true;
    }

    rsvpConfirmedWrapper.innerHTML = `
      <div class="text-center py-4 space-y-4">
        <div class="w-16 h-16 ${claseIcono} rounded-full flex items-center justify-center mx-auto border shadow-sm">
          <i data-lucide="check-check" class="w-8 h-8"></i>
        </div>

        <div>
          <span class="text-xs uppercase tracking-widest ${colorAcento} font-mono font-bold block mb-1">Estado de Respuesta</span>
          <h4 class="serif text-2xl sm:text-3xl italic ${claseTitulo} font-bold">¡Confirmación Lista!</h4>
        </div>

        <p class="text-sm sm:text-base ${claseParrafo} leading-relaxed max-w-sm mx-auto">
          ${mensajePrincipal}
        </p>

        <div class="flex flex-col items-center gap-2.5 pt-1">
          ${botonReenviarWa}
          <button
            type="button"
            data-rsvp-reset
            class="w-full py-3 px-5 ${claseBoton} border rounded-2xl text-xs font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <i data-lucide="rotate-ccw" class="w-4 h-4"></i> Volver al formulario o confirmar a alguien más
          </button>
        </div>

        <div class="pt-3 border-t ${claseSeparador} flex flex-col items-center gap-2">
          <p class="text-xs ${claseSubtexto}">¿Deseas modificar tus pases o tienes alguna duda?</p>
          <a
            href="${waDestino}"
            ${linkTargetAttr}
            class="inline-flex items-center justify-center gap-1.5 text-xs font-bold ${colorAcento} hover:underline"
          >
            <i data-lucide="message-circle" class="w-4 h-4 ${claseIconoWa}"></i> ${textoBotonContacto}
          </a>
        </div>
      </div>
    `;
    rsvpConfirmedWrapper.classList.remove("hidden");
    rsvpConfirmedWrapper.hidden = false;

    const resetBtn = rsvpConfirmedWrapper.querySelector("[data-rsvp-reset]");
    if (resetBtn) {
      resetBtn.addEventListener("click", mostrarFormularioRSVP);
    }

    if (window.lucide) lucide.createIcons();
  }

  // Comprobación inicial de localStorage
  const savedConfirmation = getSavedConfirmation();
  if (savedConfirmation) {
    renderAsistenciaYaConfirmada(savedConfirmation);
  }

  // Validación visual del nombre
  if (guestNameInput) {
    guestNameInput.addEventListener("input", () => {
      if (guestNameInput.value.trim().length > 0) {
        guestNameInput.classList.remove("border-rose-500", "bg-rose-50/30");
        if (guestNameError) guestNameError.classList.add("hidden");
      }
    });
  }

  // Mostrar u ocultar selector de pases según si el invitado asistirá (solo modo VIP)
  const attendanceSelectInit = document.getElementById("guestAttendance");
  if (attendanceSelectInit && featurePases && planActivo !== "esencial") {
    const syncPasesVisibility = () => {
      if (attendanceSelectInit.value === "no") {
        featurePases.classList.add("hidden");
      } else {
        featurePases.classList.remove("hidden");
      }
    };
    attendanceSelectInit.addEventListener("change", syncPasesVisibility);
    syncPasesVisibility();
  }

  // Acción de Confirmar
  if (sendBtn) {
    let isSubmittingRsvp = false;

    sendBtn.addEventListener("click", () => {
      if (isSubmittingRsvp) return;

      const name = guestNameInput ? guestNameInput.value.trim() : "";

      // Validación del nombre
      if (name.length < 2) {
        if (guestNameInput) {
          guestNameInput.classList.add("border-rose-500");
          guestNameInput.focus();
        }
        if (guestNameError) {
          guestNameError.classList.remove("hidden");
          if (window.lucide) lucide.createIcons();
        }
        return;
      }

      const attendanceSelect = document.getElementById("guestAttendance");
      const isAttending = attendanceSelect
        ? attendanceSelect.value === "si"
        : true;

      // Obtener el número de pases si el feature está activo y el usuario asiste
      const ticketsSelect = document.getElementById("guestTickets");
      const ticketsCount =
        featurePases &&
        !featurePases.classList.contains("hidden") &&
        isAttending &&
        ticketsSelect
          ? ticketsSelect.value
          : isAttending
            ? "1"
            : "0";

      // 1. Envío silencioso a Google Sheets
      // Usamos fetch con mode:"no-cors" + credentials:"omit" + keepalive:true en lugar de
      // navigator.sendBeacon(), porque sendBeacon() fuerza mode:"cors" + credentials:"include",
      // lo cual falla en Google Apps Script (/exec) cuando el navegador tiene sesiones/cookies de
      // Google activas (multi-cuenta), Safari ITP o WebViews de WhatsApp/Instagram.
      let sheetRequestPromise = null;
      if (INVITATION_CONFIG.sheetScriptUrl) {
        const payloadStr = JSON.stringify({
          nombre: name,
          asistencia: isAttending ? "si" : "no",
          pases: ticketsCount,
        });

        sheetRequestPromise = fetch(INVITATION_CONFIG.sheetScriptUrl, {
          method: "POST",
          mode: "no-cors",
          credentials: "omit",
          keepalive: true,
          headers: { "Content-Type": "text/plain;charset=UTF-8" },
          body: payloadStr,
        }).catch((err) => console.log("Registro Sheets en cola:", err));
      }

      // 2. Preparar mensaje y URL de WhatsApp
      const attendanceText = isAttending
        ? "¡Confirmo que sí asistiré con gusto! 🎉"
        : "Lamentablemente no podré asistir, les envío mis mejores deseos.";

      const ticketsText =
        featurePases &&
        !featurePases.classList.contains("hidden") &&
        isAttending
          ? ticketsCount === "1"
            ? " (1 persona confirmada)"
            : ` (${ticketsCount} personas confirmadas)`
          : "";

      const message = `¡Hola ${INVITATION_CONFIG.nombrePrincipal}! Soy ${name}. ${attendanceText}${ticketsText}.`;
      const waUrl = buildWhatsAppUrl(message);

      // 3. Guardar localmente el estado junto con el enlace de reenvío
      const confirmationData = {
        confirmed: true,
        name,
        isAttending,
        ticketsCount,
        waUrl,
        timestamp: Date.now(),
      };
      safeStorageSet(
        INVITATION_CONFIG.storageKey,
        JSON.stringify(confirmationData),
      );

      // 4. En móviles con Google Sheets activo, esperamos brevemente (máx. 1.5s) a que
      // la petición POST termine de enviarse antes de saltar a la app de WhatsApp para
      // evitar que iOS/Android o el WebView cancelen la conexión al cambiar de app.
      if (isMobileDevice() && sheetRequestPromise) {
        isSubmittingRsvp = true;
        const originalBtnHtml = sendBtn.innerHTML;
        sendBtn.disabled = true;
        sendBtn.textContent = "Guardando confirmación...";

        const timeoutFallback = new Promise((resolve) =>
          setTimeout(resolve, 1500),
        );

        Promise.race([sheetRequestPromise, timeoutFallback]).finally(() => {
          sendBtn.innerHTML = originalBtnHtml;
          sendBtn.disabled = false;
          isSubmittingRsvp = false;
          renderAsistenciaYaConfirmada(confirmationData);
          openWhatsApp(waUrl);
        });
        return;
      }

      // 5. En escritorio (o sin Sheets) actualizamos la UI y abrimos WhatsApp de forma síncrona
      // dentro del gesto de clic para evitar bloqueos de ventanas emergentes.
      renderAsistenciaYaConfirmada(confirmationData);
      openWhatsApp(waUrl);
    });
  }
});
