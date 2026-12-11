import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const INPUT_HTML = path.join(__dirname, "formulario-paquete-vip.html");
const OUTPUT_PDF = path.join(__dirname, "Formulario-Datos-Paquete-Signature-VIP.pdf");

async function exportPdf() {
  await fs.access(INPUT_HTML);
  const fileUrl = pathToFileURL(INPUT_HTML).href;

  let browser;
  try {
    console.log(`Cargando formulario desde ${INPUT_HTML} ...`);
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    // Evita bloquearse si no hay conexión a Google Fonts; carga de inmediato con fuentes de respaldo
    await page.route("https://fonts.googleapis.com/**", (route) => route.abort());
    await page.route("https://fonts.gstatic.com/**", (route) => route.abort());

    await page.goto(fileUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.emulateMedia({ media: "print" });
    await page.evaluate(() => document.fonts.ready);

    await page.pdf({
      path: OUTPUT_PDF,
      format: "Letter",
      printBackground: true,
      displayHeaderFooter: true,
      margin: {
        top: "12mm",
        right: "14mm",
        bottom: "16mm",
        left: "14mm",
      },
      headerTemplate: `<div></div>`,
      footerTemplate: `
        <div style="width:100%; font-family:'Segoe UI', Calibri, sans-serif; font-size:7.4pt; color:#7c7569; display:flex; justify-content:space-between; align-items:center; border-top:0.5pt solid #dfd6c3; padding:4px 0 0 0; margin:0 14mm;">
          <span><strong style="color:#8f6f1f;">INDIIN ✦</strong> Invitaciones Digitales Interactivas &nbsp;|&nbsp; Revisa ortografía, acentos y horarios antes de enviar.</span>
          <span style="color:#8f6f1f; font-weight:600;">in.di.in26@gmail.com &nbsp;·&nbsp; Pág. <span class="pageNumber"></span>/<span class="totalPages"></span></span>
        </div>
      `,
    });

    console.log(`PDF generado correctamente en: ${OUTPUT_PDF}`);
  } finally {
    if (browser) await browser.close();
  }
}

exportPdf().catch((err) => {
  console.error("Error al exportar el formulario VIP a PDF:", err);
  process.exit(1);
});
