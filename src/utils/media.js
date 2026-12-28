function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function compressImageFile(fileOrBlob, maxDim = 1024, quality = 0.78) {
  const objectUrl = URL.createObjectURL(fileOrBlob);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Nije moguće učitati sliku.'));
      el.src = objectUrl;
    });

    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const width = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || 1) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f7f6f1';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const mimeType = 'image/jpeg';
    const dataUrl = canvas.toDataURL(mimeType, quality);
    const base64 = dataUrl.split(',')[1] || '';

    return {
      id: makeId(),
      dataUrl,
      base64,
      mimeType,
      width,
      height,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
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
