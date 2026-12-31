/* Printing and downloads. Pages are scaled to the screen, so a document is printed from its own frame, not from the page. */

export const escapeHtml = (value: unknown) =>
  String(value ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export const tableHtml = (head: readonly string[], rows: readonly (readonly unknown[])[]) =>
  `<table><thead><tr>${head.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr></thead><tbody>${rows
    .map((row) => `<tr>${row.map((c) => `<td>${escapeHtml(c)}</td>`).join("")}</tr>`)
    .join("")}</tbody></table>`;

const page = (title: string, body: string) =>
  `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>
@page{size:A4;margin:18mm}body{font:11pt/1.5 Arial,sans-serif;color:#0a1240}h1{font-size:17pt;color:#04277c}
table{width:100%;border-collapse:collapse;margin:10px 0}th,td{border:1px solid #c7d1ee;padding:5px 7px;text-align:left;font-size:10pt}th{background:#e8eeff}
pre{white-space:pre-wrap;font:11pt/1.6 "Times New Roman",serif}</style></head><body>${body}</body></html>`;

/** Opens the print box, where the reader can also save as PDF. */
export function printHtml(title: string, body: string) {
  const frame = document.createElement("iframe");
  frame.style.cssText = "position:fixed;width:0;height:0;border:0";
  frame.srcdoc = page(title, body);
  frame.onload = () => {
    const view = frame.contentWindow!;
    view.onafterprint = () => frame.remove();
    view.focus();
    view.print();
  };
  document.body.append(frame);
}

export function download(name: string, content: string, type: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([`\ufeff${content}`], { type }));
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
}

/** Word opens HTML saved as .doc. */
export const downloadWord = (name: string, title: string, body: string) => download(`${name}.doc`, page(title, body), "application/msword");
