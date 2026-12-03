(() => {
  'use strict';

  const MAX_PHOTOS = 3;
  const MAX_URL = 24000;
  const jpegPattern = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/;
  const encoder = new TextEncoder();
  const decoder = new TextDecoder('utf-8', { fatal: true });

  function cleanPhotos(photos) {
    return Array.isArray(photos)
      ? photos.slice(0, MAX_PHOTOS).filter(photo =>
        typeof photo === 'string' && photo.length <= 450000 && jpegPattern.test(photo))
      : [];
  }

  async function resizePhoto(source, maxSide, quality) {
    const image = new Image();
    image.src = source;
    await image.decode();
    if (!image.naturalWidth || !image.naturalHeight) throw new Error('Foto vacía');
    const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d', { alpha: false });
    context.fillStyle = '#f4ebdb';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', quality);
  }

  async function importPhoto(file) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
        file.size > 20 * 1024 * 1024) throw new Error('Formato o tamaño no admitido');
    const url = URL.createObjectURL(file);
    try {
      return await resizePhoto(url, 1024, 0.8);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function encode(bytes) {
    let value = '';
    for (const byte of bytes) value += String.fromCharCode(byte);
    return btoa(value).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
  }

  function decode(value) {
    return Uint8Array.from(atob(value.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0));
  }

  async function deriveKey(password, salt) {
    const material = await crypto.subtle.importKey(
      'raw', encoder.encode(password), 'PBKDF2', false, ['deriveKey']
    );
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
      material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
    );
  }

  async function shareLink(card, password) {
    const url = new URL(location.href);
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const original = cleanPhotos(card.photos);
    let payload;
    for (const size of [480, 360, 260, 180, 128]) {
      const photos = await Promise.all(original.map(photo => resizePhoto(photo, size, 0.54)));
      payload = encoder.encode(JSON.stringify({ ...card, photos }));
      if (Math.ceil((payload.length + 44) * 4 / 3) + url.origin.length + url.pathname.length + url.search.length + 16 <= MAX_URL) break;
    }
    const key = await deriveKey(password, salt);
    const encrypted = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, payload));
    const packet = new Uint8Array(28 + encrypted.length);
    packet.set(salt);
    packet.set(iv, 16);
    packet.set(encrypted, 28);
    url.hash = 'regalo=v1.' + encode(packet);
    if (url.href.length > MAX_URL) throw new Error('El enlace es demasiado largo. Quita alguna foto y vuelve a intentarlo.');
    return url.href;
  }

  async function unlock(fragment, password) {
    const match = /^#regalo=v1\.([A-Za-z0-9_-]+)$/.exec(fragment);
    if (!match || fragment.length > MAX_URL) throw new Error('Enlace incompleto');
    const packet = decode(match[1]);
    if (packet.length < 45) throw new Error('Enlace incompleto');
    const key = await deriveKey(password, packet.slice(0, 16));
    const payload = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: packet.slice(16, 28) }, key, packet.slice(28)
    );
    return JSON.parse(decoder.decode(payload));
  }

  window.letterGift = { MAX_PHOTOS, cleanPhotos, importPhoto, shareLink, unlock };
})();
