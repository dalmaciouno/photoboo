import { GIFEncoder, quantize, applyPalette } from "gifenc";
import { BOOTH_NAME } from "../constants/presets";

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Generates a high-resolution 1x4 vertical photobooth strip as a JPEG Blob.
 */
export async function generateStripJpg(photos, filterCss, theme) {
  const images = await Promise.all(photos.map(loadImage));

  const frameW = 540;
  const frameH = 405; // 4:3 aspect ratio
  const padding = 36;
  const gap = 24;
  const footerH = 120;

  const canvasW = frameW + padding * 2;
  const canvasH = padding + images.length * frameH + (images.length - 1) * gap + footerH;

  const canvas = document.createElement("canvas");
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext("2d");

  // Background & outer retro border
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, canvasW, canvasH);
  ctx.lineWidth = 10;
  ctx.strokeStyle = theme.border;
  ctx.strokeRect(5, 5, canvasW - 10, canvasH - 10);

  // Draw 4 stacked photos
  images.forEach((img, index) => {
    const x = padding;
    const y = padding + index * (frameH + gap);

    ctx.save();
    ctx.filter = filterCss;
    ctx.drawImage(img, x, y, frameW, frameH);
    ctx.restore();

    // Inner photo frame stroke
    ctx.lineWidth = 4;
    ctx.strokeStyle = theme.border;
    ctx.strokeRect(x, y, frameW, frameH);
  });

  // Footer Branding & Date Stamp
  const footerCenterY = canvasH - footerH / 2;
  ctx.fillStyle = theme.text;
  ctx.textAlign = "center";
  ctx.font = "bold 28px 'Silkscreen', monospace";
  ctx.fillText(BOOTH_NAME, canvasW / 2, footerCenterY - 4);

  const dateStr = new Date().toLocaleDateString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  });
  ctx.fillStyle = theme.accent;
  ctx.font = "bold 16px 'Space Grotesk', sans-serif";
  ctx.fillText(`★ ${dateStr} ★`, canvasW / 2, footerCenterY + 26);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/jpeg", 0.94);
  });
}

/**
 * Generates an animated flipbook GIF cycling through the 4 captured photos.
 */
export async function generateFlipbookGif(photos, filterCss, theme) {
  const images = await Promise.all(photos.map(loadImage));

  const frameW = 480;
  const frameH = 360;
  const padding = 28;
  const footerH = 92;

  const canvasW = frameW + padding * 2;
  const canvasH = padding + frameH + footerH;

  const canvas = document.createElement("canvas");
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });

  const gif = GIFEncoder();
  const dateStr = new Date().toLocaleDateString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  });

  for (let i = 0; i < images.length; i++) {
    // Card background
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, canvasW, canvasH);
    ctx.lineWidth = 8;
    ctx.strokeStyle = theme.border;
    ctx.strokeRect(4, 4, canvasW - 8, canvasH - 8);

    // Filtered photo
    ctx.save();
    ctx.filter = filterCss;
    ctx.drawImage(images[i], padding, padding, frameW, frameH);
    ctx.restore();

    ctx.lineWidth = 4;
    ctx.strokeStyle = theme.border;
    ctx.strokeRect(padding, padding, frameW, frameH);

    // Footer + Frame Counter (01/04)
    const footerY = canvasH - footerH / 2;
    ctx.fillStyle = theme.text;
    ctx.textAlign = "center";
    ctx.font = "bold 22px 'Silkscreen', monospace";
    ctx.fillText(BOOTH_NAME, canvasW / 2, footerY - 2);

    ctx.fillStyle = theme.accent;
    ctx.font = "bold 14px 'Space Grotesk', sans-serif";
    ctx.fillText(`${dateStr}  •  SHOT 0${i + 1}/04`, canvasW / 2, footerY + 22);

    // Quantize & encode frame
    const { data } = ctx.getImageData(0, 0, canvasW, canvasH);
    const palette = quantize(data, 256);
    const index = applyPalette(data, palette);
    gif.writeFrame(index, canvasW, canvasH, { palette, delay: 650 });
  }

  gif.finish();
  return new Blob([gif.bytes()], { type: "image/gif" });
}