import { GIFEncoder, quantize, applyPalette } from "gifenc";
import { FILTERS, STRIP_DESIGNS } from "./boothData";

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawCover(ctx, img, x, y, w, h) {
  const imgRatio = img.width / img.height;
  const targetRatio = w / h;
  let sx = 0,
    sy = 0,
    sw = img.width,
    sh = img.height;

  if (imgRatio > targetRatio) {
    sw = img.height * targetRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / targetRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function applyEffects(ctx, x, y, w, h, effects, filterObj) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (filterObj?.tint) {
    ctx.fillStyle = filterObj.tint;
    ctx.fillRect(x, y, w, h);
  }

  if (effects.lightLeak) {
    const grad = ctx.createRadialGradient(x + w * 0.12, y + h * 0.2, 8, x + w * 0.12, y + h * 0.2, w * 0.85);
    grad.addColorStop(0, "rgba(255, 145, 70, 0.34)");
    grad.addColorStop(0.5, "rgba(255, 190, 120, 0.12)");
    grad.addColorStop(1, "rgba(255, 145, 70, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
  }

  if (effects.vignette) {
    const vig = ctx.createRadialGradient(
      x + w / 2,
      y + h / 2,
      w * 0.25,
      x + w / 2,
      y + h / 2,
      w * 0.78
    );
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(25,15,10,0.42)");
    ctx.fillStyle = vig;
    ctx.fillRect(x, y, w, h);
  }

  if (effects.grain) {
    const step = 4;
    for (let gy = y; gy < y + h; gy += step) {
      for (let gx = x; gx < x + w; gx += step) {
        const v = Math.random();
        if (v > 0.65) {
          ctx.fillStyle = v > 0.82 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
          ctx.fillRect(gx, gy, step, step);
        }
      }
    }
  }

  ctx.restore();
}

export async function renderStripBlob(photos, filterId, effects, designId) {
  const filterObj = FILTERS.find((f) => f.id === filterId) || FILTERS[0];
  const designObj = STRIP_DESIGNS.find((d) => d.id === designId) || STRIP_DESIGNS[0];

  const stripW = 600;
  const padX = 42;
  const padTop = 42;
  const gap = 22;
  const photoW = stripW - padX * 2;
  const photoH = Math.round(photoW * 0.75); // 4:3 frame
  const footerH = 148;
  const stripH = padTop + photoH * 4 + gap * 3 + footerH;

  const canvas = document.createElement("canvas");
  canvas.width = stripW;
  canvas.height = stripH;
  const ctx = canvas.getContext("2d");

  // Background pattern
  designObj.drawBg(ctx, stripW, stripH);

  // Subtle outer frame stroke
  ctx.strokeStyle = "rgba(0,0,0,0.12)";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, stripW - 4, stripH - 4);

  // Draw 4 shots
  const imgs = await Promise.all(photos.map(loadImage));
  imgs.forEach((img, idx) => {
    const py = padTop + idx * (photoH + gap);

    // Clean thin white inner mat
    ctx.fillStyle = "#fefbea";
    ctx.fillRect(padX - 6, py - 6, photoW + 12, photoH + 12);

    ctx.save();
    ctx.filter = filterObj.css === "none" ? "none" : filterObj.css;
    drawCover(ctx, img, padX, py, photoW, photoH);
    ctx.restore();

    applyEffects(ctx, padX, py, photoW, photoH, effects, filterObj);
  });

  // Solid readable footer label badge
  const badgeW = 320;
  const badgeH = 82;
  const badgeX = (stripW - badgeW) / 2;
  const badgeY = stripH - footerH + (footerH - badgeH) / 2 - 4;

  ctx.fillStyle = designObj.badgeBg;
  ctx.beginPath();
  ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 16);
  ctx.fill();

  ctx.strokeStyle = designObj.badgeBorder;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = designObj.badgeText;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 28px Georgia, serif";
  ctx.fillText("PHOTOBOO <3", stripW / 2, badgeY + 30);

  const dateStr = new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
  ctx.font = "600 16px system-ui, sans-serif";
  ctx.globalAlpha = 0.8;
  ctx.fillText(`★  ${dateStr.toUpperCase()}  ★`, stripW / 2, badgeY + 58);
  ctx.globalAlpha = 1;

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/jpeg", 0.92);
  });
}

export async function renderGifBlob(photos, filterId, effects) {
  const filterObj = FILTERS.find((f) => f.id === filterId) || FILTERS[0];
  const w = 480;
  const h = 360;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });

  const gif = GIFEncoder();
  const imgs = await Promise.all(photos.map(loadImage));

  for (const img of imgs) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.filter = filterObj.css === "none" ? "none" : filterObj.css;
    drawCover(ctx, img, 0, 0, w, h);
    ctx.restore();
    applyEffects(ctx, 0, 0, w, h, effects, filterObj);

    const { data } = ctx.getImageData(0, 0, w, h);
    const palette = quantize(data, 256);
    const index = applyPalette(data, palette);
    gif.writeFrame(index, w, h, { palette, delay: 550 });
  }

  gif.finish();
  return new Blob([gif.bytes()], { type: "image/gif" });
}
