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

function loadImageFromSrc(src) {
  return new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Image decode failed'));
    el.src = src;
  });
}

function drawToJpeg(source, srcWidth, srcHeight, maxDim, quality) {
  const scale = Math.min(1, maxDim / Math.max(srcWidth || 1, srcHeight || 1));
  const width = Math.max(1, Math.round((srcWidth || 1) * scale));
  const height = Math.max(1, Math.round((srcHeight || 1) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas nedostupan');

  ctx.fillStyle = '#eef5ee';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(source, 0, 0, width, height);

  const mimeType = 'image/jpeg';
  const dataUrl = canvas.toDataURL(mimeType, quality);
  const base64 = dataUrl.split(',')[1] || '';
  return { width, height, mimeType, dataUrl, base64 };
}

async function copyFileToMemoryBlob(fileOrBlob) {
  if (fileOrBlob && typeof fileOrBlob.arrayBuffer === 'function') {
    try {
      const buf = await fileOrBlob.arrayBuffer();
      if (buf && buf.byteLength > 0) {
        return new Blob([buf], { type: fileOrBlob.type || 'image/jpeg' });
      }
    } catch {
      // Fall back to original reference if arrayBuffer fails
    }
  }
  return fileOrBlob;
}

async function decodeAndCompress(safeBlob, maxDim, quality) {
  // 1. createImageBitmap with resizeWidth (prevents 48MP mobile OOM)
  if (typeof createImageBitmap === 'function') {
    let bitmap = null;
    try {
      bitmap = await createImageBitmap(safeBlob, {
        resizeWidth: maxDim,
        resizeQuality: 'medium',
      });
      if (bitmap.width > 0 && bitmap.height > 0) {
        return drawToJpeg(bitmap, bitmap.width, bitmap.height, maxDim, quality);
      }
    } catch {
      // continue to next decoder
    } finally {
      if (bitmap && typeof bitmap.close === 'function') {
        bitmap.close();
      }
    }

    // 2. Plain createImageBitmap
    bitmap = null;
    try {
      bitmap = await createImageBitmap(safeBlob);
      if (bitmap.width > 0 && bitmap.height > 0) {
        return drawToJpeg(bitmap, bitmap.width, bitmap.height, maxDim, quality);
      }
    } catch {
      // continue to next decoder
    } finally {
      if (bitmap && typeof bitmap.close === 'function') {
        bitmap.close();
      }
    }
  }

  // 3. URL.createObjectURL -> Image
  if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    let objUrl = '';
    try {
      objUrl = URL.createObjectURL(safeBlob);
      const img = await loadImageFromSrc(objUrl);
      const iw = img.naturalWidth || img.width || 0;
      const ih = img.naturalHeight || img.height || 0;
      if (iw > 0 && ih > 0) {
        return drawToJpeg(img, iw, ih, maxDim, quality);
      }
    } catch {
      // continue to FileReader fallback
    } finally {
      if (objUrl) URL.revokeObjectURL(objUrl);
    }
  }

  // 4. FileReader.readAsDataURL -> Image
  const srcDataUrl = await readAsDataUrl(safeBlob);
  const img = await loadImageFromSrc(srcDataUrl);
  const iw = img.naturalWidth || img.width || 0;
  const ih = img.naturalHeight || img.height || 0;
  if (iw <= 0 || ih <= 0) {
    throw new Error('Empty image dimensions');
  }
  return drawToJpeg(img, iw, ih, maxDim, quality);
}

export async function compressImageFile(fileOrBlob, maxDim = 1024, quality = 0.8) {
  const safeBlob = await copyFileToMemoryBlob(fileOrBlob);
  const formatHint = fileOrBlob?.type || 'nepoznat format';

  try {
    let out = await decodeAndCompress(safeBlob, maxDim, quality);
    if (out.base64.length <= 100) {
      out = await decodeAndCompress(safeBlob, 640, 0.72);
    }
    if (out.width <= 0 || out.height <= 0 || out.base64.length <= 100) {
      throw new Error('Empty output');
    }

    return {
      id: makeId(),
      dataUrl: out.dataUrl,
      base64: out.base64,
      mimeType: out.mimeType,
      width: out.width,
      height: out.height,
    };
  } catch {
    throw new Error(
      `Nije moguće učitati ovu fotografiju (${formatHint}). Pokušajte s drugom slikom iz galerije.`
    );
  }
}

export async function extractVideoFrames(videoFileOrBlob, count = 3) {
  const safeBlob = await copyFileToMemoryBlob(videoFileOrBlob);
  const videoUrl = URL.createObjectURL(safeBlob);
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
      reject(
        new Error(
          'Ovaj video format nije podržan na uređaju. Pokušajte s kratkim MP4 videom ili slikama.'
        )
      );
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
