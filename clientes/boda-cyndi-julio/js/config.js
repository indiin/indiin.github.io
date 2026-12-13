/**
 * @file config.js
 * @description Configuración exclusiva para la Boda VIP de Cyndi & Julio.
 * Carga las variables necesarias antes de ejecutar invitation-core.js
 */

const INVITATION_CONFIG = {
  // --- TIPO DE PROYECTO ---
  isDemo: false,
  tipoEvento: "boda", // 'boda' | 'xv' | 'fiesta'

  // --- PAQUETE Y FUNCIONES ---
  plan: "vip", // 'esencial' | 'vip'
  soloAdultos: false, // false = Evento Familiar (Niños bienvenidos)

  // --- DATOS DEL EVENTO ---
  nombrePrincipal: "Cyndi & Julio",
  fechaEvento: "2027-01-16T16:00:00", // Sábado 16 de Enero de 2027 - 4:00 PM

  // --- RSVP Y CONTACTO ---
  telefonoWhatsApp: "529611010734", // 961 101 0734 (Tuxtla Gutiérrez, Chiapas)

  // Pega aquí la URL de implementación de Google Apps Script (termina en /exec)
  // creada desde tu cuenta de INDIIN (in.di.in26@gmail.com) para este evento.
  sheetScriptUrl: "https://script.google.com/macros/s/AKfycbyNswNozjDMsuyztnW9RVtLZLJwCSVKBBSipI8_RNh5a3CFXnS1A98yyPMwF0Kwb9QW9A/exec",

  // --- ALMACENAMIENTO LOCAL ---
  storageKey: "rsvp_boda_cyndi_julio_2027_ene",
};

