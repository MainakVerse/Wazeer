import "server-only";
import { PDFDocument, rgb, StandardFonts, type PDFFont } from "pdf-lib";
import PptxGenJS from "pptxgenjs";

export type Report = { title: string; sections: { heading: string; paragraphs: string[]; bullets: string[]; table: { columns: string[]; rows: string[][] } }[] };
export type Deck = { title: string; subtitle: string; slides: { title: string; bullets: string[]; notes: string }[] };

/** The built-in PDF fonts only know Western European characters. */
const plain = (value: string) =>
  value.replace(/₹\s?/g, "Rs ").replace(/[→⇒]/g, "->").replace(/≥/g, ">=").replace(/≤/g, "<=").replace(/\s+/g, " ")
    .replace(/[^\x20-\x7e\xa0-\xff–—‘’“”•…€]/g, "").trim();

export async function pdf(report: Report) {
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const [W, H, M] = [595, 842, 56];
  const ink = rgb(0.04, 0.07, 0.25);
  const blue = rgb(0.02, 0.14, 0.53);
  let page = doc.addPage([W, H]);
  let y = H - M;

  const wrap = (value: string, font: PDFFont, size: number, width: number) => {
    const lines: string[] = [];
    let line = "";
    for (let word of plain(value).split(" ")) {
      // A word wider than the line is cut.
      while (font.widthOfTextAtSize(word, size) > width) {
        let cut = word.length - 1;
        while (cut > 1 && font.widthOfTextAtSize(word.slice(0, cut), size) > width) cut--;
        if (line) lines.push(line);
        lines.push(word.slice(0, cut));
        word = word.slice(cut);
        line = "";
      }
      const next = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(next, size) > width) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    return line ? [...lines, line] : lines;
  };
  const room = (height: number) => {
    if (y - height >= M) return;
    page = doc.addPage([W, H]);
    y = H - M;
  };
  const write = (value: string, { font = regular, size = 10.5, colour = ink, indent = 0, gap = 6 } = {}) => {
    for (const line of wrap(value, font, size, W - 2 * M - indent)) {
      room(size * 1.45);
      y -= size * 1.45;
      page.drawText(line, { x: M + indent, y, size, font, color: colour });
    }
    y -= gap;
  };

  write(report.title, { font: bold, size: 20, colour: blue, gap: 14 });
  for (const section of report.sections) {
    room(60); // keeps a heading with what follows it
    write(section.heading, { font: bold, size: 13, colour: blue });
    section.paragraphs.forEach((p) => write(p));
    for (const bullet of section.bullets) {
      room(16);
      page.drawText("•", { x: M + 4, y: y - 10.5 * 1.45, size: 10.5, font: regular, color: ink });
      write(bullet, { indent: 16, gap: 2 });
    }
    const { columns, rows } = section.table;
    if (columns.length && rows.length) {
      const width = (W - 2 * M) / columns.length;
      [columns, ...rows].forEach((row, i) => {
        const font = i ? regular : bold;
        const cells = columns.map((_, c) => wrap(row[c] ?? "", font, 8.5, width - 8));
        const height = Math.min(H - 2 * M, Math.max(1, ...cells.map((c) => c.length)) * 11 + 8);
        room(height);
        cells.forEach((lines, c) => {
          page.drawRectangle({ x: M + c * width, y: y - height, width, height, borderWidth: 0.5, borderColor: rgb(0.78, 0.82, 0.93), color: i ? rgb(1, 1, 1) : rgb(0.9, 0.93, 1) });
          lines.slice(0, Math.floor((height - 8) / 11)).forEach((line, l) => page.drawText(line, { x: M + c * width + 4, y: y - 12 - l * 11, size: 8.5, font, color: ink }));
        });
        y -= height;
      });
      y -= 8;
    }
    y -= 6;
  }
  doc.getPages().forEach((p, i, all) => p.drawText(`${i + 1} / ${all.length}`, { x: W - M - 20, y: 28, size: 8, font: regular, color: ink }));
  return Buffer.from(await doc.save());
}

export async function pptx(deck: Deck) {
  const out = new PptxGenJS();
  out.layout = "LAYOUT_WIDE";
  const cover = out.addSlide();
  cover.background = { color: "052487" };
  cover.addText(deck.title, { x: 0.8, y: 2.2, w: 11.7, h: 1.8, fontSize: 38, bold: true, color: "FFFFFF", fit: "shrink" });
  cover.addText(deck.subtitle, { x: 0.8, y: 4.2, w: 11.7, h: 0.8, fontSize: 18, color: "DBE6FF", fit: "shrink" });
  for (const { title, bullets, notes } of deck.slides) {
    const slide = out.addSlide();
    slide.addShape("rect", { x: 0, y: 0, w: 13.33, h: 1.2, fill: { color: "052487" } });
    slide.addText(title, { x: 0.6, y: 0.1, w: 12.1, h: 1, fontSize: 26, bold: true, color: "FFFFFF", fit: "shrink" });
    slide.addText(bullets.map((text) => ({ text, options: { bullet: true, breakLine: true } })), { x: 0.6, y: 1.5, w: 12.1, h: 5.5, fontSize: 18, color: "071358", valign: "top", paraSpaceAfter: 10, fit: "shrink" });
    if (notes) slide.addNotes(notes);
  }
  return (await out.write({ outputType: "nodebuffer" })) as Buffer;
}

/** A cell that starts like a formula is kept as text, so opening the file runs nothing. */
const cell = (value: string) => `"${(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value).replace(/"/g, '""')}"`;

/** The byte order mark makes Excel read it as UTF-8. */
export const csv = (columns: readonly string[], rows: string[][]) =>
  Buffer.from("\uFEFF" + [columns, ...rows].map((row) => columns.map((_, i) => cell(row[i] ?? "")).join(",")).join("\r\n"), "utf8");
