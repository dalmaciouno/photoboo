import { useEffect } from "react";

const LATEST_VERSION = "2.0.0";
const STORAGE_KEY = "photoboo_last_seen_version";

const UPDATES = [
  {
    title: "Photoboo's New Minimalist Look!",
    description:
      "A warm brown & cream layout with step-by-step navigation.",
    isNew: true,
  },
  {
    title: "New Film Filters",
    description:
      "G7X, Disposable Cam, and Faded Film presets added to the booth.",
    isNew: true,
  },
  {
    title: "Mix-and-Match Effects",
    description:
      "Toggle Film Grain, Light Leaks, and Soft Vignette over any filter.",
    isNew: true,
  },
  {
    title: "6 New Patterned Strip Designs",
    description:
      "Burgundy & Brown Polka Dots, Plaids, and Newspaper Print with a clean footer badge.",
    isNew: true,
  },
  {
    title: "Photobooth Sound Effects",
    description:
      "Countdown beeps, shutter clicks, and printing whir sounds (with mute toggle).",
    isNew: true,
  },
  {
    title: "1x4 Strip Export (JPG & GIF)",
    description:
      "Save high-res photo strips or animated flipbook GIFs right in your browser.",
    isNew: false,
  },
  {
    title: "100% Private & Client-Side",
    description:
      "No accounts, no uploads—every photo stays on your device.",
    isNew: false,
  },
];

export function shouldShowWhatsNew() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== LATEST_VERSION;
  } catch {
    return true;
  }
}

export default function WhatsNewModal({ isOpen, onClose }) {
  const handleDismiss = () => {
    try {
      localStorage.setItem(STORAGE_KEY, LATEST_VERSION);
    } catch {
      // ignore storage errors in private browsing
    }
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") handleDismiss();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2c1a0e]/45 backdrop-blur-sm p-4"
      onClick={handleDismiss}
      role="dialog"
      aria-modal="true"
      aria-labelledby="whats-new-title"
    >
      <div
        className="relative w-full max-w-xl border-y-2 border-[#895129] bg-[#fefbea] p-6 sm:p-8 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Row: NEW badge + Close button */}
        <div className="flex items-center justify-between mb-3">
          <span className="inline-flex items-center rounded-full bg-[#895129] px-3 py-1 text-[11px] font-bold tracking-wider text-[#fefbea] uppercase shadow-sm">
            New
          </span>
          <button
            onClick={handleDismiss}
            aria-label="Close What's New"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#895129]/70 hover:bg-[#895129]/10 hover:text-[#895129] transition-colors cursor-pointer"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Header */}
        <h2
          id="whats-new-title"
          className="text-2xl font-bold text-[#895129] tracking-tight"
        >
          What's New
        </h2>
        <p className="mt-1.5 text-sm text-[#5c3d24]/85 leading-relaxed">
          Check out the latest features and improvements we've added to make
          your photobooth experience even better!
        </p>
        <p className="mt-2.5 text-xs font-semibold text-[#895129]">
          Date Updated: 12/17/2026
        </p>

        <div className="mt-4">
          {UPDATES.map((item, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-2.5 border-b border-[#895129]/15 py-3 text-sm transition-colors ${
                item.isNew
                  ? "border-l-2 border-l-[#895129] pl-3 text-[#4a2c16]"
                  : "pl-4 text-[#5c3d24]/80"
              }`}
            >
              <svg
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  item.isNew ? "text-[#895129]" : "text-[#895129]/55"
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <circle cx="12" cy="12" r="9" />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8.5 12.5l2.3 2.3 4.7-5"
                />
              </svg>
              <p className="leading-snug">
                <span className={item.isNew ? "font-semibold" : "font-medium"}>
                  {item.title}
                </span>
                {item.description ? ` — ${item.description}` : ""}
              </p>
            </div>
          ))}
        </div>

        {/* Action Button */}
        <button
          onClick={handleDismiss}
          className="mt-6 w-full bg-[#895129] py-3 text-sm font-semibold text-[#fefbea] hover:bg-[#70401f] active:scale-[0.99] transition-all cursor-pointer"
        >
          Got it!
        </button>
      </div>
    </div>
  );
}
