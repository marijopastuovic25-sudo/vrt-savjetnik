function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function readAsDataUrl(fileOrBlob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Nije moguće pročitati odabranu sliku.'));
    reader.readAsDataURL(fileOrBlob);
  });
}

function isCanvasMostlyBlack(ctx, width, height) {
  try {
    const sampleSize = 16;
    const probe = document.createElement('canvas');
    probe.width = sampleSize;
    probe.height = sampleSize;
    const pctx = probe.getContext('2d');
    pctx.drawImage(ctx.canvas, 0, 0, width, height, 0, 0, sampleSize, sampleSize);
    const data = pctx.getImageData(0, 0, sampleSize, sampleSize).data;
    let nonBlackPixels = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] + data[i + 1] + data[i + 2] >= 12) {
        nonBlackPixels += 1;
      }
    }
    return nonBlackPixels === 0;
  } catch {
    return false;
  }
}

export async function compressImageFile(fileOrBlob, maxDim = 1024, quality = 0.8) {
  let width = 0;
  let height = 0;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  // Prefer createImageBitmap (fast, lower memory, handles EXIF orientation on mobile)
  let decodedWithBitmap = false;
  if (typeof createImageBitmap === 'function') {
    let bitmap = null;
    try {
      bitmap = await createImageBitmap(fileOrBlob);
      const bw = bitmap.width || 0;
      const bh = bitmap.height || 0;
      if (bw > 0 && bh > 0) {
        const scale = Math.min(1, maxDim / Math.max(bw, bh));
        width = Math.max(1, Math.round(bw * scale));
        height = Math.max(1, Math.round(bh * scale));
        canvas.width = width;
        canvas.height = height;
        ctx.fillStyle = '#f7f6f1';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(bitmap, 0, 0, width, height);
        decodedWithBitmap = true;
      }
    } catch {
      decodedWithBitmap = false;
    } finally {
      if (bitmap && typeof bitmap.close === 'function') {
        bitmap.close();
      }
    }
  }

  // Fallback to FileReader.readAsDataURL -> Image -> canvas (avoids blob URL quirks in WebViews)
  if (!decodedWithBitmap) {
    const srcDataUrl = await readAsDataUrl(fileOrBlob);
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Nije moguće učitati sliku. Pokušajte s drugom fotografijom.'));
      el.src = srcDataUrl;
    });

    const iw = img.naturalWidth || img.width || 0;
    const ih = img.naturalHeight || img.height || 0;
    if (iw <= 0 || ih <= 0) {
      throw new Error('Slika je prazna ili oštećena. Pokušajte ponovno.');
    }

    const scale = Math.min(1, maxDim / Math.max(iw, ih));
    width = Math.max(1, Math.round(iw * scale));
    height = Math.max(1, Math.round(ih * scale));
    canvas.width = width;
    canvas.height = height;
    ctx.fillStyle = '#f7f6f1';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
  }

  const mimeType = 'image/jpeg';
  const dataUrl = canvas.toDataURL(mimeType, quality);
  const base64 = dataUrl.split(',')[1] || '';

  if (width <= 0 || height <= 0 || base64.length <= 100) {
    throw new Error('Nije moguće obraditi fotografiju. Pokušajte ponovno.');
  }

  return {
    id: makeId(),
    dataUrl,
    base64,
    mimeType,
    width,
    height,
  };
}

export function captureVideoFrame(videoEl, maxDim = 1024, quality = 0.82) {
  if (
    !videoEl ||
    videoEl.readyState < 2 ||
    !videoEl.videoWidth ||
    !videoEl.videoHeight
  ) {
    throw new Error('Kamera se još učitava — pričekajte trenutak ili koristite gumb "Slikaj mobitelom".');
  }

  const vw = videoEl.videoWidth;
  const vh = videoEl.videoHeight;
  const scale = Math.min(1, maxDim / Math.max(vw, vh));
  const width = Math.max(1, Math.round(vw * scale));
  const height = Math.max(1, Math.round(vh * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(videoEl, 0, 0, width, height);

  if (isCanvasMostlyBlack(ctx, width, height)) {
    throw new Error('Kamera u pregledniku vratila je crnu sliku. Pritisnite gumb "Slikaj mobitelom" — taj način radi pouzdano na svakom mobitelu.');
  }

  const mimeType = 'image/jpeg';
  const dataUrl = canvas.toDataURL(mimeType, quality);
  const base64 = dataUrl.split(',')[1] || '';

  if (base64.length <= 100) {
    throw new Error('Nije moguće spremiti kadar kamere. Pokušajte gumb "Slikaj mobitelom".');
  }

  return {
    id: makeId(),
    dataUrl,
    base64,
    mimeType,
    width,
    height,
  };
}

export async function extractVideoFrames(videoFileOrBlob, count = 3) {
  const videoUrl = URL.createObjectURL(videoFileOrBlob);
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  video.src = videoUrl;

  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Video se predugo učitava.')), 12000);
    video.onloadedmetadata = () => {
      clearTimeout(timer);
      resolve();
    };
    video.onerror = () => {
      clearTimeout(timer);
      reject(new Error('Ovaj video format nije podržan na uređaju. Pokušajte s kratkim MP4 videom ili slikama.'));
    };
  });

  const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 1;
  const maxDim = 960;
  const vw = video.videoWidth || 640;
  const vh = video.videoHeight || 360;
  const scale = Math.min(1, maxDim / Math.max(vw, vh));
  const width = Math.max(1, Math.round(vw * scale));
  const height = Math.max(1, Math.round(vh * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const ratios = count === 1 ? [0.5] : count === 2 ? [0.25, 0.75] : [0.15, 0.5, 0.85];
  const frames = [];

  for (const r of ratios) {
    const targetTime = Math.min(Math.max(0.05, duration * r), Math.max(0.05, duration - 0.05));
    await new Promise((resolve) => {
      const done = () => resolve();
      const timeout = setTimeout(done, 2500);
      video.onseeked = () => {
        clearTimeout(timeout);
        done();
      };
      try {
        video.currentTime = targetTime;
      } catch {
        clearTimeout(timeout);
        done();
      }
    });

    ctx.fillStyle = '#f7f6f1';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(video, 0, 0, width, height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.76);
    frames.push({
      id: makeId(),
      dataUrl,
      base64: dataUrl.split(',')[1] || '',
      mimeType: 'image/jpeg',
      timestamp: Number(targetTime.toFixed(1)),
    });
  }

  return { videoUrl, duration: Number(duration.toFixed(1)), frames };
}

export async function createThumbnail(dataUrl, maxDim = 220) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const w = Math.max(1, Math.round((img.width || 1) * scale));
      const h = Math.max(1, Math.round((img.height || 1) * scale));
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      resolve(c.toDataURL('image/jpeg', 0.65));
    };
    img.onerror = () => resolve('');
    img.src = dataUrl;
  });
}
