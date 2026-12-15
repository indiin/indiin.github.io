/**
 * @file config.js
 * @description Configuración de VISTA PREVIA para la Boda VIP de Cyndi & Julio.
 * Desactiva el envío a Google Sheets para no contaminar la hoja real del cliente.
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
  telefonoWhatsApp: "", // Desactivado en vista previa
  sheetScriptUrl: "", // Desactivado en vista previa

  // --- ALMACENAMIENTO LOCAL ---
  storageKey: "preview_rsvp_boda_cyndi_julio_2027",
};

