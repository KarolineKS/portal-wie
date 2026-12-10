import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, type PDFFont, type PDFPage, rgb } from "pdf-lib";
import { APP_TIMEZONE } from "@/lib/dates";

export type CertificatePdfInput = {
  holderName: string;
  title: string;
  description: string;
  workloadHours: number;
  attended: number;
  signerName: string;
  signerRole: string;
  issuedAt: Date;
  code: string;
  verifyUrl: string;
};

// Cores do cartaz do evento.
const INK = rgb(27 / 255, 30 / 255, 92 / 255);
const SOFT = rgb(74 / 255, 77 / 255, 127 / 255);
const VIOLET = rgb(123 / 255, 63 / 255, 184 / 255);
const LAVENDER = rgb(201 / 255, 168 / 255, 239 / 255);
const STOPS: [number, number, number][] = [
  [61, 99, 221],
  [91, 63, 196],
  [180, 54, 201],
];

function mix(t: number) {
  const seg = t < 0.5 ? 0 : 1;
  const local = (t - seg * 0.5) * 2;
  const [a, b] = [STOPS[seg], STOPS[seg + 1]];
  return rgb(...(a.map((v, i) => (v + (b[i] - v) * local) / 255) as [number, number, number]));
}

/** Gradiente azul → violeta → magenta em faixas finas (o PDF não tem gradiente nativo simples). */
function gradientBar(page: PDFPage, x: number, y: number, w: number, h: number, vertical = false) {
  const steps = 80;
  for (let i = 0; i < steps; i++) {
    const color = mix(i / (steps - 1));
    if (vertical)
      page.drawRectangle({
        x,
        y: y + h - ((i + 1) * h) / steps,
        width: w,
        height: h / steps + 0.5,
        color,
      });
    else
      page.drawRectangle({ x: x + (i * w) / steps, y, width: w / steps + 0.5, height: h, color });
  }
}

function wrap(text: string, font: PDFFont, size: number, maxWidth: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function centered(
  page: PDFPage,
  text: string,
  y: number,
  font: PDFFont,
  size: number,
  color = INK,
) {
  const w = font.widthOfTextAtSize(text, size);
  page.drawText(text, { x: (page.getWidth() - w) / 2, y, size, font, color });
}

/** Diminui a fonte até o nome caber na largura. */
function fitSize(text: string, font: PDFFont, max: number, width: number) {
  let size = max;
  while (size > 18 && font.widthOfTextAtSize(text, size) > width) size -= 1;
  return size;
}

export async function renderCertificatePdf(input: CertificatePdfInput) {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  pdf.setTitle(`${input.title} - ${input.holderName}`);
  pdf.setAuthor("IEEE WIE · WIE Vision Academy");

  const [black, bold, medium, logoBytes] = await Promise.all([
    readFile(path.join(process.cwd(), "assets/fonts/Montserrat-Black.ttf")),
    readFile(path.join(process.cwd(), "assets/fonts/Montserrat-Bold.ttf")),
    readFile(path.join(process.cwd(), "assets/fonts/Montserrat-Medium.ttf")),
    readFile(path.join(process.cwd(), "assets/brand/logo-pdf.png")),
  ]);
  const fBlack = await pdf.embedFont(black, { subset: true });
  const fBold = await pdf.embedFont(bold, { subset: true });
  const fMedium = await pdf.embedFont(medium, { subset: true });
  const logo = await pdf.embedPng(logoBytes);

  // A4 deitado
  const page = pdf.addPage([842, 595]);
  const W = page.getWidth();
  const H = page.getHeight();

  // Moldura: faixa em gradiente à esquerda e filete embaixo
  gradientBar(page, 0, 0, 14, H, true);
  gradientBar(page, 14, 0, W - 14, 4);

  // Quadradinhos de pixel no canto superior direito, como no cartaz
  for (let y = 0; y < 6; y++) {
    for (let x = 0; x < 7; x++) {
      const v = (x * 7 + y * 13 + x * y) % 11;
      if (v < 3 + Math.floor(x / 2)) {
        page.drawRectangle({
          x: W - 30 - (6 - x) * 18,
          y: H - 30 - y * 18,
          width: 12,
          height: 12,
          color: LAVENDER,
          opacity: 0.25 + ((v + y) % 5) * 0.12,
        });
      }
    }
  }

  // Traços de circuito no canto inferior esquerdo
  const circuit: [number, number, number, number][] = [
    [30, 60, 90, 60],
    [90, 60, 120, 90],
    [30, 36, 140, 36],
    [140, 36, 165, 61],
  ];
  for (const [x1, y1, x2, y2] of circuit) {
    page.drawLine({
      start: { x: x1, y: y1 },
      end: { x: x2, y: y2 },
      thickness: 1.5,
      color: VIOLET,
      opacity: 0.45,
    });
  }
  for (const [cx, cy] of [
    [120, 90],
    [165, 61],
  ]) {
    page.drawCircle({
      x: cx,
      y: cy,
      size: 4,
      borderColor: VIOLET,
      borderWidth: 1.5,
      color: rgb(1, 1, 1),
      opacity: 1,
      borderOpacity: 0.6,
    });
  }

  // Logo e cabeçalho
  const logoW = 120;
  const logoH = (logo.height / logo.width) * logoW;
  page.drawImage(logo, { x: (W - logoW) / 2, y: H - 50 - logoH, width: logoW, height: logoH });

  let y = H - 70 - logoH;
  centered(page, "CERTIFICADO", y, fBlack, 34, INK);
  y -= 22;
  centered(page, input.title.toUpperCase(), y, fBold, 11, VIOLET);

  y -= 48;
  centered(page, "Certificamos que", y, fMedium, 13, SOFT);

  y -= 46;
  const nameSize = fitSize(input.holderName, fBlack, 40, W - 160);
  centered(page, input.holderName, y, fBlack, nameSize, INK);
  // filete sob o nome
  const nameW = Math.min(fBlack.widthOfTextAtSize(input.holderName, nameSize) + 40, W - 140);
  gradientBar(page, (W - nameW) / 2, y - 12, nameW, 2);

  const date = new Intl.DateTimeFormat("pt-BR", {
    timeZone: APP_TIMEZONE,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(input.issuedAt);
  const body = `${input.description}, com carga horária de ${input.workloadHours} horas${
    input.attended > 0
      ? ` e presença em ${input.attended} ${input.attended === 1 ? "aula" : "aulas"}`
      : ""
  }.`;
  y -= 44;
  for (const line of wrap(body, fMedium, 13, W - 220)) {
    centered(page, line, y, fMedium, 13, INK);
    y -= 19;
  }

  // Assinatura e data
  const sigY = 108;
  page.drawLine({
    start: { x: W / 2 - 120, y: sigY },
    end: { x: W / 2 + 120, y: sigY },
    thickness: 1,
    color: INK,
    opacity: 0.5,
  });
  centered(page, input.signerName, sigY - 16, fBold, 11, INK);
  centered(page, input.signerRole, sigY - 30, fMedium, 9, SOFT);
  centered(page, `Emitido em ${date}`, sigY - 52, fMedium, 9, SOFT);

  // Verificação
  const codeText = `Código de verificação: ${input.code}`;
  const verifyText = `Confira em ${input.verifyUrl}`;
  page.drawText(codeText, {
    x: W - 40 - fBold.widthOfTextAtSize(codeText, 8),
    y: 36,
    size: 8,
    font: fBold,
    color: INK,
  });
  page.drawText(verifyText, {
    x: W - 40 - fMedium.widthOfTextAtSize(verifyText, 7.5),
    y: 24,
    size: 7.5,
    font: fMedium,
    color: SOFT,
  });

  return pdf.save();
}
