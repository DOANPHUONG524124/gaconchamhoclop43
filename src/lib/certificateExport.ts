import {
  buildCertificateHtmlDocument,
  formatFileSlug,
  formatIsoDateStamp,
  type AwardTier,
  type StudentAwardDraft,
} from '../shared/teacherExport';

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function downloadCsvFile(csvContent: string, filename: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerBlobDownload(blob, filename);
}

export function downloadCertificateHtml(
  drafts: StudentAwardDraft[],
  filename?: string
): void {
  const title =
    drafts.length === 1
      ? `Giấy khen - ${drafts[0].studentName} (${drafts[0].studentCode})`
      : `Khen thưởng lớp học (${drafts.length} học sinh)`;
  const html = buildCertificateHtmlDocument(drafts, title);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });

  const resolvedName =
    filename ??
    (drafts.length === 1
      ? `khen-thuong-${drafts[0].studentCode}-${formatFileSlug(drafts[0].studentName)}.html`
      : `khen-thuong-ca-lop-${formatIsoDateStamp()}.html`);

  triggerBlobDownload(blob, resolvedName);
}

export function printCertificateHtml(drafts: StudentAwardDraft[]): void {
  const title =
    drafts.length === 1
      ? `Giấy khen - ${drafts[0].studentName}`
      : `Khen thưởng lớp học`;
  const html = buildCertificateHtmlDocument(drafts, title);

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument ?? iframe.contentWindow?.document;
  if (!doc || !iframe.contentWindow) {
    iframe.remove();
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const cleanup = () => {
    window.setTimeout(() => iframe.remove(), 1200);
  };

  window.setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      cleanup();
    }
  }, 150);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  if (words.length === 0 || (words.length === 1 && words[0] === '')) return [];

  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function drawChickMedallion(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number
): void {
  ctx.save();
  // Outer medallion ring
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#FEF3C7';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#D97706';
  ctx.stroke();

  // Inner dashed gold ring
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 9, 0, Math.PI * 2);
  ctx.setLineDash([6, 5]);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#F59E0B';
  ctx.stroke();
  ctx.setLineDash([]);

  // Chick tuft
  ctx.beginPath();
  ctx.moveTo(cx - 8, cy - 26);
  ctx.quadraticCurveTo(cx - 10, cy - 38, cx - 2, cy - 31);
  ctx.quadraticCurveTo(cx + 3, cy - 41, cx + 6, cy - 30);
  ctx.quadraticCurveTo(cx + 14, cy - 36, cx + 9, cy - 25);
  ctx.fillStyle = '#FACC15';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#CA8A04';
  ctx.stroke();

  // Chick face/body
  ctx.beginPath();
  ctx.ellipse(cx, cy + 5, 28, 26, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FDE047';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#CA8A04';
  ctx.stroke();

  // Eyes
  for (const dx of [-11, 11]) {
    ctx.beginPath();
    ctx.arc(cx + dx, cy - 1, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = '#133A42';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx + dx - 1.4, cy - 2.3, 1.4, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
  }

  // Cheeks
  ctx.fillStyle = 'rgba(251, 113, 133, 0.65)';
  for (const dx of [-18, 18]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx, cy + 7, 4.8, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Beak
  ctx.beginPath();
  ctx.moveTo(cx - 6, cy + 5);
  ctx.lineTo(cx + 6, cy + 5);
  ctx.lineTo(cx, cy + 13);
  ctx.closePath();
  ctx.fillStyle = '#F97316';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#C2410C';
  ctx.stroke();
  ctx.restore();
}

function getCanvasColors(tier: AwardTier) {
  if (tier === 'gold') {
    return {
      outer: '#D97706',
      inner: '#F59E0B',
      accent: '#B45309',
      badgeBg: '#FEF3C7',
      badgeText: '#92400E',
      bgBottom: '#FFFBEB',
    };
  }
  if (tier === 'silver') {
    return {
      outer: '#0284C7',
      inner: '#38BDF8',
      accent: '#0369A1',
      badgeBg: '#E0F2FE',
      badgeText: '#075985',
      bgBottom: '#F0F9FF',
    };
  }
  return {
    outer: '#16A34A',
    inner: '#4ADE80',
    accent: '#15803D',
    badgeBg: '#DCFCE7',
    badgeText: '#166534',
    bgBottom: '#F0FDF4',
  };
}

/**
 * Renders an A4-proportioned (1600×1131) certificate onto a Canvas and downloads it as a PNG file.
 */
export async function exportCertificateAsPng(draft: StudentAwardDraft): Promise<void> {
  const width = 1600;
  const height = 1131;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Trình duyệt không hỗ trợ tạo ảnh PNG.');
  }

  const colors = getCanvasColors(draft.tier);

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, '#FFFFFF');
  grad.addColorStop(1, colors.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative corner sun-glow
  const radial = ctx.createRadialGradient(width / 2, 220, 40, width / 2, 220, 560);
  radial.addColorStop(0, 'rgba(253, 230, 138, 0.28)');
  radial.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, width, height);

  // Outer solid frame
  drawRoundedRect(ctx, 44, 44, width - 88, height - 88, 28);
  ctx.lineWidth = 12;
  ctx.strokeStyle = colors.outer;
  ctx.stroke();

  // Inner dashed frame
  drawRoundedRect(ctx, 68, 68, width - 136, height - 136, 20);
  ctx.setLineDash([12, 8]);
  ctx.lineWidth = 4;
  ctx.strokeStyle = colors.inner;
  ctx.stroke();
  ctx.setLineDash([]);

  // Corner stars
  ctx.fillStyle = colors.inner;
  ctx.font = '700 32px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const [sx, sy] of [
    [104, 104],
    [width - 104, 104],
    [104, height - 104],
    [width - 104, height - 104],
  ]) {
    ctx.fillText('✦', sx, sy);
  }

  // Medallion
  drawChickMedallion(ctx, width / 2, 165, 58);

  // Header app label
  ctx.fillStyle = '#475569';
  ctx.font = '800 22px "Segoe UI", Arial, sans-serif';
  ctx.fillText('GÀ CON CHĂM CHỈ · MÔN KHOA HỌC LỚP 4', width / 2, 255);

  // Certificate Title
  ctx.fillStyle = colors.accent;
  ctx.font = '900 66px "Segoe UI", Arial, sans-serif';
  ctx.fillText(draft.certificateTitle.toUpperCase(), width / 2, 326);

  // Badge pill
  const starCount = draft.tier === 'gold' ? 3 : draft.tier === 'silver' ? 2 : 1;
  const starsText = '★'.repeat(starCount) + '☆'.repeat(3 - starCount);
  const badgeFull = `${draft.badgeLabel}  ·  ${starsText}`;
  ctx.font = '800 24px "Segoe UI", Arial, sans-serif';
  const badgeW = Math.min(720, Math.max(360, ctx.measureText(badgeFull).width + 72));
  drawRoundedRect(ctx, width / 2 - badgeW / 2, 372, badgeW, 50, 25);
  ctx.fillStyle = colors.badgeBg;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = colors.inner;
  ctx.stroke();
  ctx.fillStyle = colors.badgeText;
  ctx.fillText(badgeFull, width / 2, 398);

  // Present to
  ctx.fillStyle = '#475569';
  ctx.font = '600 25px "Segoe UI", Arial, sans-serif';
  ctx.fillText('Trân trọng trao tặng em', width / 2, 466);

  // Student Name
  ctx.fillStyle = '#0F172A';
  ctx.font = '900 58px "Segoe UI", Arial, sans-serif';
  ctx.fillText(draft.studentName, width / 2, 532);

  // Student Meta
  ctx.fillStyle = '#334155';
  ctx.font = '700 24px "Segoe UI", Arial, sans-serif';
  ctx.fillText(`Mã học sinh: ${draft.studentCode}   ·   Lớp: ${draft.className}`, width / 2, 584);

  // Achievement card box
  const boxX = 160;
  const boxY = 626;
  const boxW = width - 320;
  const boxH = 236;
  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 24);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = colors.inner;
  ctx.stroke();

  // Headline inside box
  ctx.fillStyle = colors.accent;
  ctx.font = '800 28px "Segoe UI", Arial, sans-serif';
  const headlineLines = wrapCanvasText(ctx, draft.achievementHeadline, boxW - 80).slice(0, 2);
  let textY = boxY + 46;
  for (const line of headlineLines) {
    ctx.fillText(line, width / 2, textY);
    textY += 34;
  }

  // Praise message inside box
  ctx.fillStyle = '#1E293B';
  ctx.font = '600 23px "Segoe UI", Arial, sans-serif';
  const praiseLines = wrapCanvasText(ctx, draft.praiseMessage, boxW - 96).slice(0, 3);
  textY += 8;
  for (const line of praiseLines) {
    ctx.fillText(line, width / 2, textY);
    textY += 31;
  }

  // Stats line at bottom of box
  ctx.fillStyle = '#475569';
  ctx.font = '700 20px "Segoe UI", Arial, sans-serif';
  ctx.fillText(draft.statsLine, width / 2, boxY + boxH - 28);

  // Official circular seal on bottom-left
  const sealX = 310;
  const sealY = 964;
  ctx.beginPath();
  ctx.arc(sealX, sealY, 72, 0, Math.PI * 2);
  ctx.fillStyle = colors.badgeBg;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = colors.outer;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(sealX, sealY, 62, 0, Math.PI * 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = colors.inner;
  ctx.stroke();

  ctx.fillStyle = colors.accent;
  ctx.font = '800 16px "Segoe UI", Arial, sans-serif';
  ctx.fillText('CHỨNG NHẬN', sealX, sealY - 16);
  ctx.font = '800 18px "Segoe UI", Arial, sans-serif';
  const sealRatingLines = wrapCanvasText(ctx, draft.bestRating, 110).slice(0, 2);
  sealRatingLines.forEach((line, idx) => {
    ctx.fillText(line, sealX, sealY + 12 + idx * 20);
  });

  // Teacher signature block on bottom-right
  const signX = width - 350;
  ctx.fillStyle = '#475569';
  ctx.font = 'italic 600 22px "Segoe UI", Arial, sans-serif';
  ctx.fillText(draft.issueDateText, signX, 916);

  ctx.fillStyle = '#0F172A';
  ctx.font = '800 23px "Segoe UI", Arial, sans-serif';
  ctx.fillText('Giáo viên phụ trách', signX, 952);

  ctx.fillStyle = '#0284C7';
  ctx.font = '800 28px "Segoe UI", Arial, sans-serif';
  ctx.fillText(draft.teacherName, signX, 1006);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result);
      else reject(new Error('Không thể xuất ảnh PNG khen thưởng.'));
    }, 'image/png');
  });

  const filename = `khen-thuong-${draft.studentCode}-${formatFileSlug(draft.studentName)}.png`;
  triggerBlobDownload(blob, filename);
}
