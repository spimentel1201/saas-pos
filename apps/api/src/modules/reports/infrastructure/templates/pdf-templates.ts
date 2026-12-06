import PDFDocument from 'pdfkit';

export interface PdfBrand {
  businessName: string;
  logoUrl?: string;
  address?: string;
  phone?: string;
  ruc?: string;
}

export interface PdfReportMeta {
  title: string;
  description: string;
  period: string;
  brand: PdfBrand;
  generatedAt: Date;
}

export interface PdfSummaryItem {
  label: string;
  value: string;
}

export interface PdfColumn<T> {
  header: string;
  value: (row: T) => string | number;
  align?: 'left' | 'right';
  /** Peso relativo de la columna. */
  weight?: number;
}

const INK = '#10292d';
const TEAL = '#0f3238';
const GOLD = '#7a6924';
const RULE = '#d9d7c9';
const STRIPE = '#f6f5ef';

const dateFmt = new Intl.DateTimeFormat('es-PE', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});
const timeFmt = new Intl.DateTimeFormat('es-PE', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

async function loadLogo(url?: string): Promise<Buffer | null> {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    const res = await fetch(parsed, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    const type = res.headers.get('content-type') ?? '';
    if (!type.includes('png') && !type.includes('jpeg') && !type.includes('jpg')) return null;
    return Buffer.from(await res.arrayBuffer());
  } catch {
    return null;
  }
}

function drawHeader(
  doc: PDFKit.PDFDocument,
  meta: PdfReportMeta,
  logo: Buffer | null,
  contentWidth: number,
): number {
  const left = doc.page.margins.left;
  let textX = left;

  if (logo) {
    try {
      doc.image(logo, left, 36, { fit: [58, 58], valign: 'center' });
      textX = left + 68;
    } catch {
      textX = left;
    }
  }

  doc
    .fillColor(INK)
    .font('Helvetica-Bold')
    .fontSize(16)
    .text(meta.brand.businessName, textX, 38, {
      width: contentWidth - (textX - left),
      ellipsis: true,
    });

  const contact = [meta.brand.address, meta.brand.phone, meta.brand.ruc && `RUC ${meta.brand.ruc}`]
    .filter(Boolean)
    .join('  ·  ');
  if (contact) {
    doc
      .fillColor('#66726f')
      .font('Helvetica')
      .fontSize(8)
      .text(contact, textX, 59, {
        width: contentWidth - (textX - left),
        ellipsis: true,
      });
  }

  doc.fillColor(TEAL).font('Helvetica-Bold').fontSize(19).text(meta.title, left, 100, {
    width: contentWidth,
  });
  doc.fillColor('#66726f').font('Helvetica').fontSize(9).text(meta.description, left, 126, {
    width: contentWidth,
  });
  doc
    .fillColor(GOLD)
    .font('Helvetica')
    .fontSize(8)
    .text(
      `Periodo: ${meta.period}    |    Generado: ${timeFmt.format(meta.generatedAt)}`,
      left,
      143,
      { width: contentWidth },
    );

  doc
    .moveTo(left, 160)
    .lineTo(left + contentWidth, 160)
    .strokeColor(GOLD)
    .lineWidth(1.2)
    .stroke();
  return 174;
}

function drawSummary(
  doc: PDFKit.PDFDocument,
  summary: PdfSummaryItem[],
  left: number,
  contentWidth: number,
  y: number,
): number {
  if (summary.length === 0) return y;
  const gap = 8;
  const boxWidth = (contentWidth - gap * (summary.length - 1)) / summary.length;

  summary.forEach((item, index) => {
    const x = left + index * (boxWidth + gap);
    doc.roundedRect(x, y, boxWidth, 42, 4).fill(STRIPE);
    doc.rect(x, y, boxWidth, 2).fill(GOLD);
    doc
      .fillColor('#66726f')
      .font('Helvetica')
      .fontSize(7.5)
      .text(item.label.toUpperCase(), x + 8, y + 8, { width: boxWidth - 16, ellipsis: true });
    doc
      .fillColor(INK)
      .font('Helvetica-Bold')
      .fontSize(12)
      .text(item.value, x + 8, y + 21, { width: boxWidth - 16, ellipsis: true });
  });

  return y + 54;
}

function drawTableHeader<T>(
  doc: PDFKit.PDFDocument,
  columns: PdfColumn<T>[],
  widths: number[],
  left: number,
  y: number,
  rowHeight: number,
): void {
  doc
    .rect(
      left,
      y,
      widths.reduce((a, b) => a + b, 0),
      rowHeight,
    )
    .fill(TEAL);
  let x = left;
  columns.forEach((col, i) => {
    doc
      .fillColor('#ffffff')
      .font('Helvetica-Bold')
      .fontSize(8)
      .text(col.header.toUpperCase(), x + 5, y + 7, {
        width: (widths[i] ?? 0) - 10,
        align: col.align === 'right' ? 'right' : undefined,
        ellipsis: true,
      });
    x += widths[i] ?? 0;
  });
}

function drawFooter(doc: PDFKit.PDFDocument, meta: PdfReportMeta, pageCount: number): void {
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    const width = doc.page.width;
    const height = doc.page.height;
    const originalBottom = doc.page.margins.bottom;
    // El pie se dibuja bajo el margen inferior. Sin anularlo, PDFKit agrega
    // una página nueva por cada texto del pie.
    doc.page.margins.bottom = 0;

    doc
      .moveTo(36, height - 38)
      .lineTo(width - 36, height - 38)
      .strokeColor(RULE)
      .lineWidth(0.6)
      .stroke();
    doc
      .fillColor('#66726f')
      .font('Helvetica')
      .fontSize(7.5)
      .text(`${meta.brand.businessName}  ·  ${meta.title}`, 36, height - 30, {
        width: width - 120,
        ellipsis: true,
      });
    doc.text(`Página ${i - range.start + 1} de ${pageCount}`, width - 84, height - 30, {
      width: 48,
      align: 'right',
    });

    doc.page.margins.bottom = originalBottom;
  }
}

export async function buildReportPdf<T>(
  meta: PdfReportMeta,
  columns: PdfColumn<T>[],
  rows: T[],
  summary: PdfSummaryItem[] = [],
): Promise<Buffer> {
  const doc = new PDFDocument({
    size: 'A4',
    layout: 'landscape',
    margin: 36,
    bufferPages: true,
    info: { Title: meta.title, Author: meta.brand.businessName, Creator: 'Salkhi' },
  });

  const chunks: Buffer[] = [];
  doc.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
  const finished = new Promise<Buffer>((resolve) =>
    doc.on('end', () => resolve(Buffer.concat(chunks))),
  );

  const contentWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
  const logo = await loadLogo(meta.brand.logoUrl);
  let y = drawHeader(doc, meta, logo, contentWidth);
  y = drawSummary(doc, summary, doc.page.margins.left, contentWidth, y);

  const totalWeight = columns.reduce((acc, col) => acc + (col.weight ?? 1), 0);
  const widths = columns.map((col) => (contentWidth * (col.weight ?? 1)) / totalWeight);
  const headerHeight = 22;
  const rowHeight = 19;
  const bottomLimit = doc.page.height - 52;

  let page = 0;
  drawTableHeader(doc, columns, widths, doc.page.margins.left, y, headerHeight);
  y += headerHeight;

  rows.forEach((row, index) => {
    if (y + rowHeight > bottomLimit) {
      page += 1;
      doc.addPage();
      y = doc.page.margins.top + 4;
      drawTableHeader(doc, columns, widths, doc.page.margins.left, y, headerHeight);
      y += headerHeight;
    }

    if (index % 2 === 1) {
      doc.rect(doc.page.margins.left, y, contentWidth, rowHeight).fill(STRIPE);
    }

    let x = doc.page.margins.left;
    columns.forEach((col, i) => {
      const raw = col.value(row);
      const text = typeof raw === 'number' ? String(raw) : raw;
      doc
        .fillColor(INK)
        .font('Helvetica')
        .fontSize(8)
        .text(text, x + 5, y + 6, {
          width: (widths[i] ?? 0) - 10,
          height: rowHeight - 8,
          ellipsis: true,
          align: col.align === 'right' ? 'right' : undefined,
        });
      x += widths[i] ?? 0;
    });

    doc
      .moveTo(doc.page.margins.left, y + rowHeight)
      .lineTo(doc.page.margins.left + contentWidth, y + rowHeight)
      .strokeColor(RULE)
      .lineWidth(0.4)
      .stroke();
    y += rowHeight;
  });

  if (rows.length === 0) {
    doc
      .fillColor('#66726f')
      .font('Helvetica')
      .fontSize(10)
      .text('No hay datos para el periodo seleccionado.', doc.page.margins.left, y + 16, {
        width: contentWidth,
        align: 'center',
      });
  }

  drawFooter(doc, meta, page + 1);
  doc.end();
  return finished;
}

export function formatDateCell(value: Date | string): string {
  return dateFmt.format(new Date(value));
}

export const money = new Intl.NumberFormat('es-PE', {
  style: 'currency',
  currency: 'PEN',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
