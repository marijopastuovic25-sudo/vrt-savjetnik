function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function readAsDataUrl(fileOrBlob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Nije moguće pročitati odabranu sliku.'));
    reader.readAsDataURL(fileOrBlob);
  });
}

function drawToJpegCanvas(source, srcW, srcH, maxDim, quality) {
  const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
  const width = Math.max(1, Math.round(srcW * scale));
  const height = Math.max(1, Math.round(srcH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Platno nije dostupno.');

  ctx.fillStyle = '#eef5ee';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(source, 0, 0, width, height);

  const mimeType = 'image/jpeg';
  const dataUrl = canvas.toDataURL(mimeType, quality);
  const base64 = dataUrl.split(',')[1] || '';

  if (width <= 0 || height <= 0 || base64.length <= 100) {
    throw new Error('Prazna obrađena slika.');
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

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Nije moguće učitati sliku.'));
    el.src = src;
  });
}

export async function compressImageFile(fileOrBlob, maxDim = 960, quality = 0.78) {
  // Attempt 1: Low-memory native downscale via createImageBitmap (prevents OOM on 12–50MP mobile cameras)
  if (typeof createImageBitmap === 'function') {
    let bitmap = null;
    try {
      try {
        bitmap = await createImageBitmap(fileOrBlob, {
          resizeWidth: maxDim,
          resizeQuality: 'medium',
        });
      } catch {
        bitmap = await createImageBitmap(fileOrBlob);
      }
      const bw = bitmap?.width || 0;
      const bh = bitmap?.height || 0;
      if (bw > 0 && bh > 0) {
        return drawToJpegCanvas(bitmap, bw, bh, maxDim, quality);
      }
    } catch {
      // Fall through to next attempt
    } finally {
      if (bitmap && typeof bitmap.close === 'function') {
        bitmap.close();
      }
    }
  }

  // Attempt 2: Object URL -> Image -> scaled canvas (low JS heap usage)
  let objectUrl = '';
  try {
    objectUrl = URL.createObjectURL(fileOrBlob);
    const img = await loadImageElement(objectUrl);
    const iw = img.naturalWidth || img.width || 0;
    const ih = img.naturalHeight || img.height || 0;
    if (iw > 0 && ih > 0) {
      return drawToJpegCanvas(img, iw, ih, maxDim, quality);
    }
  } catch {
    // Fall through to next attempt
  } finally {
    if (objectUrl) {
      try {
        URL.revokeObjectURL(objectUrl);
      } catch {}
    }
  }

  // Attempt 3: FileReader data URL -> Image -> scaled canvas
  let rawDataUrl = '';
  try {
    rawDataUrl = await readAsDataUrl(fileOrBlob);
    const img = await loadImageElement(rawDataUrl);
    const iw = img.naturalWidth || img.width || 0;
    const ih = img.naturalHeight || img.height || 0;
    if (iw > 0 && ih > 0) {
      return drawToJpegCanvas(img, iw, ih, maxDim, quality);
    }
  } catch {
    // Fall through to raw fallback
  }

  // Attempt 4: Accept raw data URL directly if reasonably sized (<= 8 MB)
  try {
    const fileSize = Number(fileOrBlob?.size || 0);
    if (fileSize > 0 && fileSize <= 8 * 1024 * 1024) {
      const dataUrl = rawDataUrl || (await readAsDataUrl(fileOrBlob));
      const base64 = dataUrl.split(',')[1] || '';
      if (dataUrl.startsWith('data:image/') && base64.length > 100) {
        return {
          id: makeId(),
          dataUrl,
          base64,
          mimeType: fileOrBlob.type || 'image/jpeg',
          width: 0,
          height: 0,
        };
      }
    }
  } catch {
    // Handled below
  }

  throw new Error(
    'Nije moguće obraditi fotografiju s kamere. Pokušajte ponovno ili pritisnite "Odaberi iz galerije".'
  );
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

    ctx.fillStyle = '#eef5ee';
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
