import { useEffect } from "react";

const LATEST_VERSION = "2.0.0";
const STORAGE_KEY = "photoboo_last_seen_version";

const UPDATES = [
  {
    title: "Photoboo's New Minimalist Look!",
    description: "A warm brown & cream layout with step-by-step navigation.",
  },
  {
    title: "New Film Filters",
    description: "G7X, Disposable Cam, and Faded Film presets added to the booth.",
  },
  {
    title: "Mix-and-Match Effects",
    description: "Toggle Film Grain, Light Leaks, and Soft Vignette over any filter.",
  },
  {
    title: "6 New Patterned Strip Designs",
    description: "Polka dots, plaids, and newspaper prints with a clean footer badge.",
  },
  {
    title: "Photobooth Sound Effects",
    description: "Countdown beeps, shutter clicks, and printing sounds.",
  },
  {
    title: "1x4 Strip Export (JPG & GIF)",
    description: "Save high-resolution photo strips or animated flipbook GIFs.",
  },
];

export default function WhatsNewModal({ isOpen, onClose }) {
  const handleDismiss = () => {
    try {
      localStorage.setItem(STORAGE_KEY, LATEST_VERSION);
    } catch {
      // Storage can be unavailable in private browsing.
    }
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        try {
          localStorage.setItem(STORAGE_KEY, LATEST_VERSION);
        } catch {
          // Storage can be unavailable in private browsing.
        }
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2c1a0e]/45 p-4 backdrop-blur-sm"
      onClick={handleDismiss}
      role="dialog"
      aria-modal="true"
      aria-labelledby="whats-new-title"
    >
      <div
        className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto border-y-2 border-[#895129] bg-[#fefbea] p-6 sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <span className="rounded-full bg-[#895129] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#fefbea]">
            New
          </span>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Close What's New"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#895129]/70 hover:bg-[#895129]/10 hover:text-[#895129]"
          >
            <span aria-hidden="true" className="text-xl leading-none">×</span>
          </button>
        </div>

        <h2 id="whats-new-title" className="text-2xl font-bold tracking-tight text-[#895129]">
          What's New
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[#5c3d24]/85">
          See the latest improvements to the Photoboo experience.
        </p>

        <div className="mt-4">
          {UPDATES.map((item) => (
            <div
              key={item.title}
              className="border-b border-l-2 border-[#895129]/15 border-l-[#895129] py-3 pl-3 text-sm text-[#4a2c16]"
            >
              <span className="font-semibold">{item.title}</span>
              {" — "}
              {item.description}
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          className="mt-6 w-full cursor-pointer bg-[#895129] py-3 text-sm font-semibold text-[#fefbea] hover:bg-[#70401f]"
        >
          Got it!
        </button>
      </div>
    </div>
  );
}
