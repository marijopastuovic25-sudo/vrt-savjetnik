function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image load failed'));
    img.src = src;
  });
}

function drawSoftShadow(ctx, x, y, rx, ry, alpha = 0.24) {
  ctx.save();
  ctx.fillStyle = `rgba(22, 34, 24, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBlob(ctx, x, y, r, color, alpha = 0.88) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBlossoms(ctx, points, r, colors) {
  points.forEach(([px, py], idx) => {
    ctx.save();
    ctx.fillStyle = colors[idx % colors.length];
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function drawVineCluster(ctx, x, y, s) {
  drawSoftShadow(ctx, x, y + s * 0.65, s * 0.72, s * 0.16, 0.2);
  const greens = ['#2d6a3e', '#3c804c', '#53995f', '#245732'];
  drawBlob(ctx, x - s * 0.34, y + s * 0.22, s * 0.34, greens[0], 0.82);
  drawBlob(ctx, x + s * 0.32, y + s * 0.12, s * 0.32, greens[1], 0.84);
  drawBlob(ctx, x - s * 0.14, y - s * 0.22, s * 0.36, greens[2], 0.82);
  drawBlob(ctx, x + s * 0.18, y - s * 0.44, s * 0.3, greens[3], 0.8);
  drawBlob(ctx, x - s * 0.26, y - s * 0.56, s * 0.25, greens[1], 0.78);
  drawBlob(ctx, x, y + s * 0.05, s * 0.34, greens[2], 0.75);
  drawBlossoms(
    ctx,
    [
      [x - s * 0.2, y - s * 0.36],
      [x + s * 0.22, y - s * 0.24],
      [x - s * 0.05, y + s * 0.18],
      [x + s * 0.34, y + s * 0.08],
      [x - s * 0.3, y - s * 0.04],
    ],
    Math.max(2.5, s * 0.075),
    ['#fff6e8', '#f2b8b5', '#e9d8f4']
  );
}

function drawLowFlowerBed(ctx, x, y, s) {
  drawSoftShadow(ctx, x, y + s * 0.26, s * 0.86, s * 0.18, 0.22);
  drawBlob(ctx, x - s * 0.42, y + s * 0.06, s * 0.34, '#3d7948', 0.85);
  drawBlob(ctx, x + s * 0.42, y + s * 0.08, s * 0.32, '#4d8a55', 0.85);
  drawBlob(ctx, x, y - s * 0.02, s * 0.38, '#5a995f', 0.86);
  drawBlob(ctx, x - s * 0.18, y + s * 0.08, s * 0.24, '#6aa96c', 0.82);
  drawBlob(ctx, x + s * 0.2, y - s * 0.06, s * 0.24, '#3a7445', 0.8);
  drawBlossoms(
    ctx,
    [
      [x - s * 0.44, y - s * 0.06],
      [x - s * 0.22, y - s * 0.18],
      [x + s * 0.02, y - s * 0.2],
      [x + s * 0.26, y - s * 0.12],
      [x + s * 0.46, y - s * 0.02],
      [x - s * 0.08, y + s * 0.02],
      [x + s * 0.18, y + s * 0.06],
    ],
    Math.max(2.8, s * 0.08),
    ['#a686d8', '#f6ca6b', '#e88b6b', '#fff8ec']
  );
}

function drawTreeAndLawn(ctx, x, y, s) {
  // Soft lawn wash beneath tree
  ctx.save();
  ctx.globalAlpha = 0.24;
  ctx.fillStyle = '#5f9e52';
  ctx.beginPath();
  ctx.ellipse(x, y + s * 0.42, s * 1.35, s * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawSoftShadow(ctx, x + s * 0.06, y + s * 0.44, s * 0.62, s * 0.14, 0.24);

  // Trunk
  ctx.save();
  ctx.fillStyle = '#6f4c32';
  ctx.beginPath();
  ctx.roundRect(x - s * 0.09, y - s * 0.12, s * 0.18, s * 0.58, s * 0.06);
  ctx.fill();
  ctx.restore();

  // Canopy
  drawBlob(ctx, x, y - s * 0.36, s * 0.48, '#326f3f', 0.86);
  drawBlob(ctx, x - s * 0.32, y - s * 0.26, s * 0.34, '#44874d', 0.84);
  drawBlob(ctx, x + s * 0.32, y - s * 0.24, s * 0.32, '#285c34', 0.84);
  drawBlob(ctx, x - s * 0.12, y - s * 0.56, s * 0.3, '#5ba05e', 0.8);
  drawBlossoms(
    ctx,
    [
      [x - s * 0.22, y - s * 0.3],
      [x + s * 0.16, y - s * 0.42],
      [x + s * 0.28, y - s * 0.18],
      [x - s * 0.04, y - s * 0.22],
    ],
    Math.max(3, s * 0.075),
    ['#d96245', '#e47a57']
  );
}

function drawIndoorPlanter(ctx, x, y, s, zoneText) {
  const isSmall = /prozor|dask|stolić|polic|kaktus/.test(zoneText);
  const scale = isSmall ? s * 0.62 : s * 0.92;
  drawSoftShadow(ctx, x, y + scale * 0.48, scale * 0.42, scale * 0.1, 0.24);

  // Terracotta pot
  ctx.save();
  ctx.fillStyle = isSmall ? '#c66b3d' : '#b86238';
  ctx.beginPath();
  ctx.moveTo(x - scale * 0.3, y + scale * 0.1);
  ctx.lineTo(x + scale * 0.3, y + scale * 0.1);
  ctx.lineTo(x + scale * 0.22, y + scale * 0.48);
  ctx.lineTo(x - scale * 0.22, y + scale * 0.48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d88255';
  ctx.beginPath();
  ctx.roundRect(x - scale * 0.34, y + scale * 0.04, scale * 0.68, scale * 0.1, scale * 0.04);
  ctx.fill();
  ctx.restore();

  if (isSmall) {
    // Small succulent / fern
    drawBlob(ctx, x - scale * 0.16, y - scale * 0.08, scale * 0.17, '#4f8c56', 0.9);
    drawBlob(ctx, x + scale * 0.16, y - scale * 0.08, scale * 0.16, '#3e7748', 0.9);
    drawBlob(ctx, x, y - scale * 0.2, scale * 0.18, '#65a369', 0.9);
  } else {
    // Tall ficus / corner foliage
    ctx.save();
    ctx.fillStyle = '#6f4e37';
    ctx.fillRect(x - scale * 0.04, y - scale * 0.45, scale * 0.08, scale * 0.52);
    ctx.restore();
    drawBlob(ctx, x, y - scale * 0.58, scale * 0.38, '#2d683c', 0.88);
    drawBlob(ctx, x - scale * 0.26, y - scale * 0.42, scale * 0.28, '#3f7e4b', 0.86);
    drawBlob(ctx, x + scale * 0.26, y - scale * 0.44, scale * 0.26, '#509359', 0.85);
    drawBlob(ctx, x, y - scale * 0.8, scale * 0.24, '#5fa366', 0.82);
  }
}

export async function createFreeAfterPreview(beforeDataUrl, plan) {
  if (!beforeDataUrl || !plan?.zones?.length) return null;

  try {
    const img = await loadImage(beforeDataUrl);
    const iw = img.naturalWidth || img.width || 0;
    const ih = img.naturalHeight || img.height || 0;
    if (iw <= 0 || ih <= 0) return null;

    const maxDim = 1024;
    const scale = Math.min(1, maxDim / Math.max(iw, ih));
    const width = Math.max(1, Math.round(iw * scale));
    const height = Math.max(1, Math.round(ih * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // Slight warm daylight lift so before/after feels vivid yet natural
    ctx.save();
    if ('filter' in ctx) {
      ctx.filter = 'saturate(1.08) contrast(1.03)';
    }
    ctx.drawImage(img, 0, 0, width, height);
    ctx.restore();

    const baseSize = Math.min(width, height) * 0.14;
    const isIndoorSpace = plan.spaceType === 'unutarnji';

    plan.zones.forEach((zone, idx) => {
      const x = ((Math.min(88, Math.max(12, Number(zone.xPercent) || 25 + idx * 18))) / 100) * width;
      const y = ((Math.min(84, Math.max(18, Number(zone.yPercent) || 45 + (idx % 2) * 16))) / 100) * height;
      const zoneText = `${zone.zoneName || ''} ${zone.strategy || ''}`.toLowerCase();

      if (isIndoorSpace || /kut|prozor|stolić|polic|soba/.test(zoneText)) {
        drawIndoorPlanter(ctx, x, y, baseSize, zoneText);
      } else if (/ograd|penjač|puzav/.test(zoneText)) {
        drawVineCluster(ctx, x, y, baseSize * 1.15);
      } else if (/otvor|površin|voćk|trav/.test(zoneText)) {
        drawTreeAndLawn(ctx, x, y, baseSize * 1.1);
      } else {
        drawLowFlowerBed(ctx, x, y, baseSize * 1.05);
      }
    });

    // Subtle unobtrusive badge in bottom-left corner
    const badgeText = 'Skica uređenja (besplatni način)';
    const fontSize = Math.max(11, Math.round(Math.min(width, height) * 0.024));
    ctx.save();
    ctx.font = `600 ${fontSize}px system-ui, -apple-system, sans-serif`;
    const metrics = ctx.measureText(badgeText);
    const padX = Math.round(fontSize * 0.85);
    const padY = Math.round(fontSize * 0.5);
    const bw = metrics.width + padX * 2;
    const bh = fontSize + padY * 2;
    const bx = 14;
    const by = height - bh - 14;

    ctx.fillStyle = 'rgba(28, 77, 50, 0.82)';
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, bh / 2);
    ctx.fill();

    ctx.fillStyle = '#f7f6f1';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, bx + padX, by + bh / 2 + 0.5);
    ctx.restore();

    return canvas.toDataURL('image/jpeg', 0.84);
  } catch {
    return null;
  }
}
