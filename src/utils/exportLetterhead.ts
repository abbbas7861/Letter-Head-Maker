import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LogoEmblem } from '../components/LogoEmblem';
import {
  FONT_PRESETS,
  INK_PALETTES,
  LetterheadData,
  PAPER_DIMENSIONS,
} from '../types/letterhead';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  if (!text.trim()) return [];
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawHeadingLine(
  ctx: CanvasRenderingContext2D,
  line: string,
  x: number,
  y: number,
  align: 'left' | 'center',
  titleSize: number,
  headingWeight: number,
  headingFamily: string
) {
  const mainFont = `${headingWeight} ${titleSize}px ${headingFamily}`;
  const ampSize = Math.round(titleSize * 0.92);
  const ampFont = `600 ${ampSize}px "DM Sans", system-ui, -apple-system, sans-serif`;

  if (!line.includes('&')) {
    ctx.font = mainFont;
    ctx.textAlign = align;
    ctx.fillText(line, x, y);
    return;
  }

  const parts = line.split(/(&)/g).filter(Boolean);
  let totalW = 0;
  const widths = parts.map((p) => {
    ctx.font = p === '&' ? ampFont : mainFont;
    const w = ctx.measureText(p).width;
    totalW += w;
    return w;
  });

  let cursorX = align === 'center' ? x - totalW / 2 : x;
  ctx.textAlign = 'left';

  parts.forEach((p, idx) => {
    if (p === '&') {
      ctx.font = ampFont;
      ctx.fillText(p, cursorX, y + titleSize * 0.04);
    } else {
      ctx.font = mainFont;
      ctx.fillText(p, cursorX, y);
    }
    cursorX += widths[idx];
  });
}

function buildHeadingSvgTspans(text: string): string {
  if (!text.includes('&')) return escapeXml(text);
  return text
    .split(/(&)/g)
    .filter(Boolean)
    .map((part) =>
      part === '&'
        ? `<tspan font-family="&quot;DM Sans&quot;, system-ui, sans-serif" font-weight="600" font-size="0.92em">&amp;</tspan>`
        : escapeXml(part)
    )
    .join('');
}

function getSafeFileName(shopName: string, ext: string): string {
  const slug = (shopName || 'letterhead')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return `${slug || 'letterhead'}-letterhead.${ext}`;
}

function triggerDownload(url: string, filename: string) {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function buildRenderedLogoSvg(
  data: LetterheadData,
  primaryColor: string,
  tintColor: string,
  size = 64
): string {
  return renderToStaticMarkup(
    React.createElement(LogoEmblem, {
      shopName: data.shopName.trim(),
      logoMode: data.logoMode === 'custom' ? 'auto' : data.logoMode,
      logoFrame: data.logoFrame,
      selectedBusinessId: data.selectedBusinessId,
      selectedIconName: data.selectedIconName,
      primaryColor,
      tintColor,
      size,
    })
  );
}

function resolvePlacementFields(data: LetterheadData) {
  const mainAddress = data.address.trim();
  const customFooterAddress = (data.footerAddress || '').trim();

  const headerAddress =
    data.addressPlacement === 'header' || data.addressPlacement === 'both'
      ? mainAddress
      : '';

  const lowerAddress =
    data.addressPlacement === 'footer' || data.addressPlacement === 'both'
      ? customFooterAddress || mainAddress
      : '';

  const activeNote = data.showOptionalNote ? data.optionalNote.trim() : '';

  return {
    shopName: data.shopName.trim(),
    proprietorName: data.proprietorName.trim(),
    contactNo: data.contactNo.trim(),
    headerAddress,
    lowerAddress,
    underTitleNote:
      activeNote && data.optionalNotePlacement === 'under-title' ? activeNote : '',
    headerRightNote:
      activeNote && data.optionalNotePlacement === 'header-right' ? activeNote : '',
    belowHeaderNote:
      activeNote && data.optionalNotePlacement === 'below-header' ? activeNote : '',
    footerNote:
      activeNote && data.optionalNotePlacement === 'footer' ? activeNote : '',
  };
}

export async function exportAsPng(data: LetterheadData): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const paper = PAPER_DIMENSIONS[data.paperSize];
  const ink = INK_PALETTES.find((p) => p.id === data.inkId) ?? INK_PALETTES[0];
  const font = FONT_PRESETS.find((f) => f.id === data.fontPreset) ?? FONT_PRESETS[0];

  const scale = paper.exportWidth / paper.pxWidth;
  const canvas = document.createElement('canvas');
  canvas.width = paper.exportWidth;
  canvas.height = paper.exportHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not initialize canvas context');

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.scale(scale, scale);

  const W = paper.pxWidth;
  const H = paper.pxHeight;

  const {
    shopName,
    proprietorName,
    contactNo,
    headerAddress,
    lowerAddress,
    underTitleNote,
    headerRightNote,
    belowHeaderNote,
    footerNote,
  } = resolvePlacementFields(data);

  let logoImg: HTMLImageElement | null = null;
  try {
    if (data.logoMode === 'custom' && data.customLogoUrl) {
      logoImg = await loadImage(data.customLogoUrl);
    } else {
      const svgMarkup = buildRenderedLogoSvg(data, ink.primary, ink.tint, 128);
      const encoded = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
      logoImg = await loadImage(encoded);
    }
  } catch {
    logoImg = null;
  }

  if (data.layout === 'framed') {
    ctx.strokeStyle = ink.rule;
    ctx.lineWidth = 1;
    ctx.strokeRect(24, 24, W - 48, H - 48);
  }

  if (data.layout === 'classic' || data.layout === 'modern') {
    ctx.fillStyle = ink.primary;
    ctx.fillRect(0, 0, W, data.layout === 'modern' ? 6 : 4);
  }

  const padX = data.layout === 'framed' ? 56 : 48;
  const padTop = data.layout === 'framed' ? 48 : 40;

  if (data.layout === 'centered') {
    const centerX = W / 2;
    let cursorY = padTop;
    const logoSize = 54;

    if (logoImg) {
      drawContainedImage(ctx, logoImg, centerX - logoSize / 2, cursorY, logoSize, logoSize);
      cursorY += logoSize + 12;
    }

    if (shopName) {
      ctx.font = `${font.headingWeight} 28px ${font.headingFamily}`;
      ctx.fillStyle = ink.primary;
      ctx.textBaseline = 'top';
      const titleLines = wrapLines(ctx, shopName, W - padX * 2);
      for (const line of titleLines) {
        drawHeadingLine(
          ctx,
          line,
          centerX,
          cursorY,
          'center',
          28,
          font.headingWeight,
          font.headingFamily
        );
        cursorY += 34;
      }
    }

    if (proprietorName) {
      cursorY += 2;
      ctx.font = `500 13px ${font.bodyFamily}`;
      ctx.fillStyle = ink.muted;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(`Prop. ${proprietorName}`, centerX, cursorY);
      cursorY += 18;
    }

    if (underTitleNote) {
      cursorY += 2;
      ctx.font = `italic 400 12px ${font.bodyFamily}`;
      ctx.fillStyle = ink.muted;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const nLines = wrapLines(ctx, underTitleNote, 520);
      for (const line of nLines) {
        ctx.fillText(line, centerX, cursorY);
        cursorY += 16;
      }
    }

    const contactLineParts: string[] = [];
    if (contactNo) contactLineParts.push(`Tel: ${contactNo}`);
    if (headerAddress) contactLineParts.push(headerAddress);
    if (headerRightNote) contactLineParts.push(headerRightNote);
    const combinedContact = contactLineParts.join('  |  ');

    if (combinedContact) {
      cursorY += 4;
      ctx.font = `400 12px ${font.bodyFamily}`;
      ctx.fillStyle = '#44403C';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const cLines = wrapLines(ctx, combinedContact, 560);
      for (const line of cLines) {
        ctx.fillText(line, centerX, cursorY);
        cursorY += 17;
      }
    }

    cursorY += 16;
    ctx.fillStyle = ink.primary;
    ctx.fillRect(padX, cursorY, W - padX * 2, 1.5);
    ctx.fillStyle = ink.rule;
    ctx.fillRect(padX, cursorY + 4.5, W - padX * 2, 0.5);

    if (belowHeaderNote) {
      ctx.font = `500 11.5px ${font.bodyFamily}`;
      ctx.fillStyle = ink.muted;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(belowHeaderNote, centerX, cursorY + 13);
    }
  } else {
    const logoSize = data.layout === 'classic' ? 58 : data.layout === 'framed' ? 54 : 52;
    const rightColMaxW = 250;
    const leftGap = 16;
    const leftTextMaxW = W - padX * 2 - rightColMaxW - 24 - (logoImg ? logoSize + leftGap : 0);

    let leftTextH = 0;
    let titleLines: string[] = [];
    if (shopName) {
      const titleSize = data.layout === 'classic' ? 27 : 25;
      ctx.font = `${font.headingWeight} ${titleSize}px ${font.headingFamily}`;
      titleLines = wrapLines(ctx, shopName, Math.max(200, leftTextMaxW));
      leftTextH += titleLines.length * (titleSize + 6);
    }
    if (proprietorName) {
      leftTextH += 18;
    }
    let underNoteLines: string[] = [];
    if (underTitleNote) {
      ctx.font = `italic 400 11.5px ${font.bodyFamily}`;
      underNoteLines = wrapLines(ctx, underTitleNote, Math.max(200, leftTextMaxW));
      leftTextH += underNoteLines.length * 16;
    }

    ctx.font = `400 12px ${font.bodyFamily}`;
    const addrLines = headerAddress ? wrapLines(ctx, headerAddress, rightColMaxW) : [];
    const rightNoteLines = headerRightNote
      ? wrapLines(ctx, headerRightNote, rightColMaxW)
      : [];
    const rightH =
      (contactNo ? 18 : 0) +
      addrLines.length * 17 +
      rightNoteLines.length * 16;

    const headerBlockH = Math.max(logoSize, leftTextH, rightH);
    const centerY = padTop + headerBlockH / 2;

    if (logoImg) {
      drawContainedImage(ctx, logoImg, padX, centerY - logoSize / 2, logoSize, logoSize);
    }

    const textStartX = padX + (logoImg ? logoSize + leftGap : 0);
    let leftY = centerY - leftTextH / 2;

    if (titleLines.length > 0) {
      const titleSize = data.layout === 'classic' ? 27 : 25;
      ctx.fillStyle = ink.primary;
      ctx.textBaseline = 'top';
      for (const line of titleLines) {
        drawHeadingLine(
          ctx,
          line,
          textStartX,
          leftY,
          'left',
          titleSize,
          font.headingWeight,
          font.headingFamily
        );
        leftY += titleSize + 5;
      }
    }

    if (proprietorName) {
      leftY += 2;
      ctx.font = `500 12.5px ${font.bodyFamily}`;
      ctx.fillStyle = ink.muted;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      const propLabel =
        data.layout === 'modern' ? `Proprietor: ${proprietorName}` : `Prop. ${proprietorName}`;
      ctx.fillText(propLabel, textStartX, leftY);
      leftY += 17;
    }

    if (underNoteLines.length > 0) {
      leftY += 2;
      ctx.font = `italic 400 11.5px ${font.bodyFamily}`;
      ctx.fillStyle = ink.muted;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      for (const line of underNoteLines) {
        ctx.fillText(line, textStartX, leftY);
        leftY += 16;
      }
    }

    let rightY = data.layout === 'modern' ? padTop + 2 : centerY - rightH / 2;
    const rightX = W - padX;

    if (contactNo) {
      ctx.font = `600 12px ${font.bodyFamily}`;
      ctx.fillStyle = ink.primary;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      const phoneLabel = data.layout === 'classic' ? `Ph: ${contactNo}` : contactNo;
      ctx.fillText(phoneLabel, rightX, rightY);
      rightY += 18;
    }

    if (addrLines.length > 0) {
      ctx.font = `400 12px ${font.bodyFamily}`;
      ctx.fillStyle = '#44403C';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      for (const line of addrLines) {
        ctx.fillText(line, rightX, rightY);
        rightY += 17;
      }
    }

    if (rightNoteLines.length > 0) {
      ctx.font = `400 11.5px ${font.bodyFamily}`;
      ctx.fillStyle = ink.muted;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      for (const line of rightNoteLines) {
        ctx.fillText(line, rightX, rightY);
        rightY += 16;
      }
    }

    const dividerY = padTop + headerBlockH + 20;

    if (data.layout === 'modern') {
      ctx.fillStyle = ink.primary;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(padX, dividerY, W - padX * 2, 1.5);
      ctx.globalAlpha = 1;
    } else if (data.layout === 'framed') {
      const midX = W / 2;
      ctx.fillStyle = ink.primary;
      ctx.fillRect(padX, dividerY, W / 2 - padX - 14, 1);
      ctx.fillRect(midX + 14, dividerY, W / 2 - padX - 14, 1);
      ctx.save();
      ctx.translate(midX, dividerY + 0.5);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-3, -3, 6, 6);
      ctx.restore();
    } else {
      ctx.fillStyle = ink.primary;
      ctx.fillRect(padX, dividerY, W - padX * 2, 1.5);
      ctx.fillStyle = ink.rule;
      ctx.fillRect(padX, dividerY + 4.5, W - padX * 2, 0.5);
    }

    if (belowHeaderNote) {
      ctx.font = `500 11.5px ${font.bodyFamily}`;
      ctx.fillStyle = ink.muted;
      ctx.textAlign = data.layout === 'framed' ? 'center' : 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(
        belowHeaderNote,
        data.layout === 'framed' ? W / 2 : padX,
        dividerY + 13
      );
    }
  }

  // Lower Footer (Lower Address, Optional Footer Comment, or Bottom Hairline)
  if (lowerAddress || footerNote || data.showBottomRule) {
    const bottomPad = data.layout === 'framed' ? 36 : 32;
    ctx.font = `400 11.5px ${font.bodyFamily}`;
    const footerAddrLines = lowerAddress
      ? wrapLines(ctx, lowerAddress, W - padX * 2)
      : [];
    const footerNoteLines = footerNote
      ? wrapLines(ctx, footerNote, W - padX * 2)
      : [];
    const textLinesCount = footerAddrLines.length + footerNoteLines.length;
    const textBlockH = textLinesCount > 0 ? textLinesCount * 16 + 10 : 0;
    const ruleY = H - bottomPad - textBlockH;

    ctx.fillStyle = ink.rule;
    ctx.fillRect(padX, ruleY, W - padX * 2, 1);

    let fy = ruleY + 10;
    if (footerNoteLines.length > 0) {
      ctx.font = `500 11.5px ${font.bodyFamily}`;
      ctx.fillStyle = ink.muted;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      for (const line of footerNoteLines) {
        ctx.fillText(line, W / 2, fy);
        fy += 16;
      }
    }
    if (footerAddrLines.length > 0) {
      ctx.font = `400 11.5px ${font.bodyFamily}`;
      ctx.fillStyle = '#44403C';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      for (const line of footerAddrLines) {
        ctx.fillText(line, W / 2, fy);
        fy += 16;
      }
    }
  }

  ctx.restore();

  const dataUrl = canvas.toDataURL('image/png', 1.0);
  triggerDownload(dataUrl, getSafeFileName(data.shopName, 'png'));
}

function drawContainedImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  boxW: number,
  boxH: number
) {
  const ratio = Math.min(boxW / img.width, boxH / img.height);
  const drawW = img.width * ratio;
  const drawH = img.height * ratio;
  const offsetX = x + (boxW - drawW) / 2;
  const offsetY = y + (boxH - drawH) / 2;
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function exportAsSvg(data: LetterheadData): void {
  const paper = PAPER_DIMENSIONS[data.paperSize];
  const ink = INK_PALETTES.find((p) => p.id === data.inkId) ?? INK_PALETTES[0];
  const font = FONT_PRESETS.find((f) => f.id === data.fontPreset) ?? FONT_PRESETS[0];

  const W = paper.pxWidth;
  const H = paper.pxHeight;

  const {
    shopName,
    proprietorName,
    contactNo,
    headerAddress,
    lowerAddress,
    underTitleNote,
    headerRightNote,
    belowHeaderNote,
    footerNote,
  } = resolvePlacementFields(data);

  let logoEmbed = '';
  const padX = data.layout === 'framed' ? 56 : 48;
  const padTop = data.layout === 'framed' ? 48 : 40;
  const logoSize =
    data.layout === 'centered'
      ? 54
      : data.layout === 'classic'
      ? 58
      : data.layout === 'framed'
      ? 54
      : 52;

  const logoX = data.layout === 'centered' ? W / 2 - logoSize / 2 : padX;
  const logoY = padTop;

  if (data.logoMode === 'custom' && data.customLogoUrl) {
    logoEmbed = `<image href="${escapeXml(data.customLogoUrl)}" x="${logoX}" y="${logoY}" width="${logoSize}" height="${logoSize}" preserveAspectRatio="xMidYMid meet"/>`;
  } else {
    const rawSvg = buildRenderedLogoSvg(data, ink.primary, ink.tint, logoSize);
    logoEmbed = `<svg x="${logoX}" y="${logoY}" width="${logoSize}" height="${logoSize}" viewBox="0 0 64 64">${rawSvg
      .replace(/^<svg[^>]*>/, '')
      .replace(/<\/svg>$/, '')}</svg>`;
  }

  let bodySvg = '';

  if (data.layout === 'framed') {
    bodySvg += `<rect x="24" y="24" width="${W - 48}" height="${H - 48}" fill="none" stroke="${ink.rule}" stroke-width="1"/>`;
  }
  if (data.layout === 'classic' || data.layout === 'modern') {
    bodySvg += `<rect x="0" y="0" width="${W}" height="${data.layout === 'modern' ? 6 : 4}" fill="${ink.primary}"/>`;
  }

  if (data.layout === 'centered') {
    const cx = W / 2;
    let y = padTop + logoSize + 34;
    if (shopName) {
      bodySvg += `<text x="${cx}" y="${y}" text-anchor="middle" fill="${ink.primary}" font-family="${escapeXml(font.headingFamily)}" font-weight="${font.headingWeight}" font-size="28">${buildHeadingSvgTspans(shopName)}</text>`;
      y += 22;
    }
    if (proprietorName) {
      bodySvg += `<text x="${cx}" y="${y}" text-anchor="middle" fill="${ink.muted}" font-family="${escapeXml(font.bodyFamily)}" font-weight="500" font-size="13">Prop. ${escapeXml(proprietorName)}</text>`;
      y += 18;
    }
    if (underTitleNote) {
      bodySvg += `<text x="${cx}" y="${y}" text-anchor="middle" fill="${ink.muted}" font-family="${escapeXml(font.bodyFamily)}" font-style="italic" font-size="12">${escapeXml(underTitleNote)}</text>`;
      y += 18;
    }
    const contactJoined = [
      contactNo ? `Tel: ${contactNo}` : '',
      headerAddress,
      headerRightNote,
    ]
      .filter(Boolean)
      .join('  |  ');
    if (contactJoined) {
      bodySvg += `<text x="${cx}" y="${y}" text-anchor="middle" fill="#44403C" font-family="${escapeXml(font.bodyFamily)}" font-size="12">${escapeXml(contactJoined)}</text>`;
      y += 20;
    }
    bodySvg += `<rect x="${padX}" y="${y}" width="${W - padX * 2}" height="1.5" fill="${ink.primary}"/>`;
    bodySvg += `<rect x="${padX}" y="${y + 4.5}" width="${W - padX * 2}" height="0.5" fill="${ink.rule}"/>`;
    if (belowHeaderNote) {
      bodySvg += `<text x="${cx}" y="${y + 22}" text-anchor="middle" fill="${ink.muted}" font-family="${escapeXml(font.bodyFamily)}" font-weight="500" font-size="11.5">${escapeXml(belowHeaderNote)}</text>`;
    }
  } else {
    const leftTextX = padX + logoSize + 16;
    const titleY = padTop + 24;
    if (shopName) {
      bodySvg += `<text x="${leftTextX}" y="${titleY}" fill="${ink.primary}" font-family="${escapeXml(font.headingFamily)}" font-weight="${font.headingWeight}" font-size="${data.layout === 'classic' ? 27 : 25}">${buildHeadingSvgTspans(shopName)}</text>`;
    }
    if (proprietorName) {
      const propLabel =
        data.layout === 'modern' ? `Proprietor: ${proprietorName}` : `Prop. ${proprietorName}`;
      bodySvg += `<text x="${leftTextX}" y="${titleY + 20}" fill="${ink.muted}" font-family="${escapeXml(font.bodyFamily)}" font-weight="500" font-size="12.5">${escapeXml(propLabel)}</text>`;
    }
    if (underTitleNote) {
      bodySvg += `<text x="${leftTextX}" y="${titleY + (proprietorName ? 37 : 20)}" fill="${ink.muted}" font-family="${escapeXml(font.bodyFamily)}" font-style="italic" font-size="11.5">${escapeXml(underTitleNote)}</text>`;
    }

    const rightX = W - padX;
    let rightY = padTop + 18;
    if (contactNo) {
      const phoneLabel = data.layout === 'classic' ? `Ph: ${contactNo}` : contactNo;
      bodySvg += `<text x="${rightX}" y="${rightY}" text-anchor="end" fill="${ink.primary}" font-family="${escapeXml(font.bodyFamily)}" font-weight="600" font-size="12">${escapeXml(phoneLabel)}</text>`;
      rightY += 18;
    }
    if (headerAddress) {
      bodySvg += `<text x="${rightX}" y="${rightY}" text-anchor="end" fill="#44403C" font-family="${escapeXml(font.bodyFamily)}" font-size="12">${escapeXml(headerAddress)}</text>`;
      rightY += 17;
    }
    if (headerRightNote) {
      bodySvg += `<text x="${rightX}" y="${rightY}" text-anchor="end" fill="${ink.muted}" font-family="${escapeXml(font.bodyFamily)}" font-size="11.5">${escapeXml(headerRightNote)}</text>`;
    }

    const divY = padTop + Math.max(logoSize, underTitleNote ? 68 : 56) + 22;
    if (data.layout === 'modern') {
      bodySvg += `<rect x="${padX}" y="${divY}" width="${W - padX * 2}" height="1.5" fill="${ink.primary}" opacity="0.85"/>`;
    } else if (data.layout === 'framed') {
      const mid = W / 2;
      bodySvg += `<rect x="${padX}" y="${divY}" width="${mid - padX - 14}" height="1" fill="${ink.primary}"/>`;
      bodySvg += `<rect x="${mid + 14}" y="${divY}" width="${mid - padX - 14}" height="1" fill="${ink.primary}"/>`;
      bodySvg += `<rect x="${mid - 3}" y="${divY - 2.5}" width="6" height="6" transform="rotate(45 ${mid} ${divY + 0.5})" fill="${ink.primary}"/>`;
    } else {
      bodySvg += `<rect x="${padX}" y="${divY}" width="${W - padX * 2}" height="1.5" fill="${ink.primary}"/>`;
      bodySvg += `<rect x="${padX}" y="${divY + 4.5}" width="${W - padX * 2}" height="0.5" fill="${ink.rule}"/>`;
    }

    if (belowHeaderNote) {
      const noteX = data.layout === 'framed' ? W / 2 : padX;
      const anchor = data.layout === 'framed' ? 'middle' : 'start';
      bodySvg += `<text x="${noteX}" y="${divY + 22}" text-anchor="${anchor}" fill="${ink.muted}" font-family="${escapeXml(font.bodyFamily)}" font-weight="500" font-size="11.5">${escapeXml(belowHeaderNote)}</text>`;
    }
  }

  if (lowerAddress || footerNote || data.showBottomRule) {
    const bottomPad = data.layout === 'framed' ? 36 : 32;
    const linesCount = (footerNote ? 1 : 0) + (lowerAddress ? 1 : 0);
    const ruleY = H - bottomPad - (linesCount > 0 ? linesCount * 16 + 10 : 0);
    bodySvg += `<rect x="${padX}" y="${ruleY}" width="${W - padX * 2}" height="1" fill="${ink.rule}"/>`;

    let fy = ruleY + 22;
    if (footerNote) {
      bodySvg += `<text x="${W / 2}" y="${fy}" text-anchor="middle" fill="${ink.muted}" font-family="${escapeXml(font.bodyFamily)}" font-weight="500" font-size="11.5">${escapeXml(footerNote)}</text>`;
      fy += 16;
    }
    if (lowerAddress) {
      bodySvg += `<text x="${W / 2}" y="${fy}" text-anchor="middle" fill="#44403C" font-family="${escapeXml(font.bodyFamily)}" font-size="11.5">${escapeXml(lowerAddress)}</text>`;
    }
  }

  const svgDoc = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${paper.mmWidth}mm" height="${paper.mmHeight}mm" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#FFFFFF"/>
  ${logoEmbed}
  ${bodySvg}
</svg>`;

  const blob = new Blob([svgDoc], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, getSafeFileName(data.shopName, 'svg'));
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
