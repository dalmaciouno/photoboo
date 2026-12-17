export const FILTERS = [
  {
    id: "original",
    name: "Original",
    css: "none",
    tint: null,
  },
  {
    id: "g7x",
    name: "G7X",
    css: "contrast(1.08) brightness(1.06) saturate(1.16) sepia(0.08)",
    tint: "rgba(255, 232, 200, 0.07)",
  },
  {
    id: "disposable",
    name: "Disposable Cam",
    css: "contrast(1.18) brightness(0.98) saturate(1.22) sepia(0.18) hue-rotate(-6deg)",
    tint: "rgba(244, 180, 90, 0.12)",
  },
  {
    id: "faded",
    name: "Faded Film",
    css: "contrast(0.88) brightness(1.08) saturate(0.78) sepia(0.16)",
    tint: "rgba(245, 235, 215, 0.14)",
  },
  {
    id: "kodak",
    name: "90s Kodak",
    css: "contrast(1.1) brightness(1.02) saturate(1.25) sepia(0.22)",
    tint: "rgba(255, 210, 120, 0.1)",
  },
  {
    id: "bw",
    name: "B&W Mono",
    css: "grayscale(1) contrast(1.18) brightness(1.02)",
    tint: null,
  },
];

export const STRIP_DESIGNS = [
  {
    id: "classic-cream",
    name: "Classic Cream",
    badgeBg: "#fefbea",
    badgeText: "#895129",
    badgeBorder: "rgba(137, 81, 41, 0.25)",
    previewStyle: {
      backgroundColor: "#fefbea",
    },
    drawBg(ctx, w, h) {
      ctx.fillStyle = "#fefbea";
      ctx.fillRect(0, 0, w, h);
    },
  },
  {
    id: "brown-dots",
    name: "Brown Polka Dots",
    badgeBg: "#fefbea",
    badgeText: "#895129",
    badgeBorder: "#895129",
    previewStyle: {
      backgroundColor: "#895129",
      backgroundImage: "radial-gradient(#fefbea 2.5px, transparent 2.5px)",
      backgroundSize: "16px 16px",
    },
    drawBg(ctx, w, h) {
      ctx.fillStyle = "#895129";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#fefbea";
      const step = 36;
      for (let y = 0; y < h + step; y += step) {
        for (let x = 0; x < w + step; x += step) {
          const offsetX = (y / step) % 2 === 0 ? 0 : step / 2;
          ctx.beginPath();
          ctx.arc(x + offsetX, y, 5.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
  },
  {
    id: "burgundy-dots",
    name: "Burgundy Polka Dots",
    badgeBg: "#fefbea",
    badgeText: "#6b1d2f",
    badgeBorder: "#6b1d2f",
    previewStyle: {
      backgroundColor: "#6b1d2f",
      backgroundImage: "radial-gradient(#fefbea 2.5px, transparent 2.5px)",
      backgroundSize: "16px 16px",
    },
    drawBg(ctx, w, h) {
      ctx.fillStyle = "#6b1d2f";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#fefbea";
      const step = 36;
      for (let y = 0; y < h + step; y += step) {
        for (let x = 0; x < w + step; x += step) {
          const offsetX = (y / step) % 2 === 0 ? 0 : step / 2;
          ctx.beginPath();
          ctx.arc(x + offsetX, y, 5.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
  },
  {
    id: "brown-plaid",
    name: "Brown & Cream Plaid",
    badgeBg: "#fefbea",
    badgeText: "#5e3519",
    badgeBorder: "#895129",
    previewStyle: {
      backgroundColor: "#fefbea",
      backgroundImage:
        "linear-gradient(90deg, rgba(137,81,41,0.35) 50%, transparent 50%), linear-gradient(rgba(137,81,41,0.35) 50%, transparent 50%)",
      backgroundSize: "20px 20px",
    },
    drawBg(ctx, w, h) {
      ctx.fillStyle = "#fefbea";
      ctx.fillRect(0, 0, w, h);
      const size = 44;
      ctx.fillStyle = "rgba(137, 81, 41, 0.28)";
      for (let x = 0; x < w; x += size * 2) ctx.fillRect(x, 0, size, h);
      for (let y = 0; y < h; y += size * 2) ctx.fillRect(0, y, w, size);
      ctx.strokeStyle = "rgba(94, 53, 25, 0.25)";
      ctx.lineWidth = 2;
      for (let x = 0; x < w; x += size) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += size) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    },
  },
  {
    id: "pink-plaid",
    name: "Pink Plaid",
    badgeBg: "#fff8f8",
    badgeText: "#9e4a60",
    badgeBorder: "#d98ca0",
    previewStyle: {
      backgroundColor: "#fff5f7",
      backgroundImage:
        "linear-gradient(90deg, rgba(226,143,164,0.42) 50%, transparent 50%), linear-gradient(rgba(226,143,164,0.42) 50%, transparent 50%)",
      backgroundSize: "20px 20px",
    },
    drawBg(ctx, w, h) {
      ctx.fillStyle = "#fff5f7";
      ctx.fillRect(0, 0, w, h);
      const size = 44;
      ctx.fillStyle = "rgba(226, 143, 164, 0.36)";
      for (let x = 0; x < w; x += size * 2) ctx.fillRect(x, 0, size, h);
      for (let y = 0; y < h; y += size * 2) ctx.fillRect(0, y, w, size);
    },
  },
  {
    id: "yellow-plaid",
    name: "Yellow Plaid",
    badgeBg: "#fefbea",
    badgeText: "#8f6914",
    badgeBorder: "#d9b44a",
    previewStyle: {
      backgroundColor: "#fffbe6",
      backgroundImage:
        "linear-gradient(90deg, rgba(235,196,82,0.42) 50%, transparent 50%), linear-gradient(rgba(235,196,82,0.42) 50%, transparent 50%)",
      backgroundSize: "20px 20px",
    },
    drawBg(ctx, w, h) {
      ctx.fillStyle = "#fffbe6";
      ctx.fillRect(0, 0, w, h);
      const size = 44;
      ctx.fillStyle = "rgba(235, 196, 82, 0.36)";
      for (let x = 0; x < w; x += size * 2) ctx.fillRect(x, 0, size, h);
      for (let y = 0; y < h; y += size * 2) ctx.fillRect(0, y, w, size);
    },
  },
  {
    id: "newspaper",
    name: "Newspaper Print",
    badgeBg: "#f4efe2",
    badgeText: "#2e2822",
    badgeBorder: "#2e2822",
    previewStyle: {
      backgroundColor: "#ede7d9",
      backgroundImage:
        "repeating-linear-gradient(0deg, rgba(46,40,34,0.16) 0px, rgba(46,40,34,0.16) 2px, transparent 2px, transparent 7px)",
    },
    drawBg(ctx, w, h) {
      ctx.fillStyle = "#ede7d9";
      ctx.fillRect(0, 0, w, h);

      // Subtle paper grain lines
      ctx.fillStyle = "rgba(46, 40, 34, 0.14)";
      ctx.font = "bold 18px Georgia, serif";
      const headlines = [
        "THE DAILY PHOTOBOO",
        "MEMORIES IN PRINT",
        "VINTAGE STRIP EDITION",
        "CAPTURED LIVE • 2026",
      ];
      for (let y = 26; y < h; y += 64) {
        const text = headlines[(Math.floor(y / 64)) % headlines.length];
        ctx.fillText(text, 16, y);
        ctx.fillRect(16, y + 8, w - 32, 2);
        for (let line = 0; line < 3; line++) {
          ctx.fillRect(16, y + 18 + line * 10, (w - 48) * 0.48, 3);
          ctx.fillRect(w / 2 + 8, y + 18 + line * 10, (w - 48) * 0.48, 3);
        }
      }
    },
  },
];
