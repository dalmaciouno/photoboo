import { useEffect, useRef, useState } from "react";
import WhatsNewModal, { shouldShowWhatsNew } from "./components/WhatsNewModal";
import { FILTERS, STRIP_DESIGNS } from "./utils/boothData";
import { renderStripBlob, renderGifBlob } from "./utils/exportStrip";
import {
  playClick,
  playCountdownBeep,
  playShutterClick,
  playPrintWhir,
} from "./utils/sound";

const STEPS = [
  { id: "pose", label: "Pose" },
  { id: "tweak", label: "Tweak" },
  { id: "strip", label: "Strip" },
  { id: "export", label: "Save" },
];

export default function App() {
  const [step, setStep] = useState("welcome"); // welcome | pose | tweak | strip | export
  const [showWhatsNew, setShowWhatsNew] = useState(() => shouldShowWhatsNew());
  const [muted, setMuted] = useState(false);

  // Camera state
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraError, setCameraError] = useState("");
  const [mirrored, setMirrored] = useState(true);
  const [photos, setPhotos] = useState([]);
  const [countdown, setCountdown] = useState(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [flash, setFlash] = useState(false);

  // Creative state
  const [filterId, setFilterId] = useState("g7x");
  const [effects, setEffects] = useState({
    grain: false,
    lightLeak: false,
    vignette: false,
  });
  const [designId, setDesignId] = useState("brown-dots");

  // Export state
  const [isExporting, setIsExporting] = useState(false);
  const [stripPreviewUrl, setStripPreviewUrl] = useState("");

  const activeFilter = FILTERS.find((f) => f.id === filterId) || FILTERS[0];
  const activeDesign = STRIP_DESIGNS.find((d) => d.id === designId) || STRIP_DESIGNS[0];

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const startCamera = async () => {
    setCameraError("");
    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCameraError(
        "Camera access was blocked. Close any floating bubbles/overlays, allow camera permission in your browser, and tap Retry."
      );
    }
  };

  useEffect(() => {
    if (step === "pose") {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [step]);

  // Generate preview image when entering export step
  useEffect(() => {
    if (step !== "export" || photos.length !== 4) return;
    let revoked = false;
    let url = "";
    renderStripBlob(photos, filterId, effects, designId).then((blob) => {
      if (revoked || !blob) return;
      url = URL.createObjectURL(blob);
      setStripPreviewUrl(url);
    });
    return () => {
      revoked = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [step, photos, filterId, effects, designId]);

  const captureSingleFrame = () => {
    const video = videoRef.current;
    if (!video) return null;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");

    if (mirrored) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.92);
  };

  const runFourShotSequence = async () => {
    if (isCapturing || cameraError) return;
    playClick(muted);
    setIsCapturing(true);
    setPhotos([]);
    const captured = [];

    for (let shot = 0; shot < 4; shot++) {
      for (let t = 3; t >= 1; t--) {
        setCountdown(t);
        playCountdownBeep(muted, t === 1);
        await new Promise((r) => setTimeout(r, 850));
      }
      setCountdown(null);
      setFlash(true);
      playShutterClick(muted);

      const frame = captureSingleFrame();
      if (frame) {
        captured.push(frame);
        setPhotos([...captured]);
      }

      setTimeout(() => setFlash(false), 180);
      if (shot < 3) {
        await new Promise((r) => setTimeout(r, 700));
      }
    }

    setIsCapturing(false);
    setStep("tweak");
  };

  const handleDownloadJpg = async () => {
    setIsExporting(true);
    playPrintWhir(muted);
    try {
      const blob = await renderStripBlob(photos, filterId, effects, designId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `photoboo-strip-${Date.now()}.jpg`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadGif = async () => {
    setIsExporting(true);
    playPrintWhir(muted);
    try {
      const blob = await renderGifBlob(photos, filterId, effects);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `photoboo-flipbook-${Date.now()}.gif`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    playClick(muted);
    try {
      const blob = await renderStripBlob(photos, filterId, effects, designId);
      const file = new File([blob], "photoboo-strip.jpg", { type: "image/jpeg" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: "My Photoboo Strip",
          files: [file],
        });
      } else {
        handleDownloadJpg();
      }
    } catch {
      // user cancelled share
    }
  };

  const dateLabel = new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });

  const renderStripPreview = (compact = false) => (
    <div
      className={`mx-auto rounded-lg p-3 shadow-lg border border-[#895129]/20 transition-all ${
        compact ? "w-[170px]" : "w-[230px] sm:w-[250px]"
      }`}
      style={activeDesign.previewStyle}
    >
      <div className="space-y-2">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="relative aspect-[4/3] w-full overflow-hidden bg-[#fefbea] p-1 shadow-sm"
          >
            {photos[idx] ? (
              <>
                <img
                  src={photos[idx]}
                  alt={`Shot ${idx + 1}`}
                  className="h-full w-full object-cover"
                  style={{ filter: activeFilter.css }}
                />
                {activeFilter.tint && (
                  <div
                    className="pointer-events-none absolute inset-1"
                    style={{ backgroundColor: activeFilter.tint }}
                  />
                )}
                {effects.lightLeak && (
                  <div
                    className="pointer-events-none absolute inset-1"
                    style={{
                      background:
                        "radial-gradient(circle at 12% 20%, rgba(255,145,70,0.34), transparent 70%)",
                    }}
                  />
                )}
                {effects.vignette && (
                  <div
                    className="pointer-events-none absolute inset-1"
                    style={{
                      background:
                        "radial-gradient(circle, transparent 42%, rgba(25,15,10,0.42) 100%)",
                    }}
                  />
                )}
                {effects.grain && (
                  <div
                    className="pointer-events-none absolute inset-1 opacity-25 mix-blend-overlay"
                    style={{
                      backgroundImage:
                        "radial-gradient(#000 0.75px, transparent 0.75px)",
                      backgroundSize: "4px 4px",
                    }}
                  />
                )}
              </>
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#f4efe2] text-[10px] font-medium text-[#895129]/45">
                Shot {idx + 1}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Solid Readable Footer Badge */}
      <div
        className="mt-3 rounded-xl px-2 py-2 text-center shadow-sm"
        style={{
          backgroundColor: activeDesign.badgeBg,
          color: activeDesign.badgeText,
          border: `1.5px solid ${activeDesign.badgeBorder}`,
        }}
      >
        <p className="font-serif text-xs font-bold tracking-wide">
          PHOTOBOO &lt;3
        </p>
        <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-widest opacity-80">
          ★ {dateLabel} ★
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#fefbea] text-[#4a2c16] flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#895129]/15 bg-[#fefbea]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <button
            onClick={() => {
              playClick(muted);
              setStep("welcome");
            }}
            className="flex items-center gap-2 cursor-pointer"
          >
            <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#895129]">
              photoboo<span className="text-sm align-top ml-0.5">★</span>
            </span>
            <span className="hidden sm:inline-block rounded-full border border-[#895129]/20 bg-white/70 px-2.5 py-0.5 text-[11px] font-medium text-[#895129]">
              by UNO
            </span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                playClick(muted);
                setShowWhatsNew(true);
              }}
              className="rounded-full border border-[#895129]/25 bg-white/70 px-3 py-1.5 text-xs font-semibold text-[#895129] hover:bg-[#895129]/10 transition-colors cursor-pointer"
            >
              What's New
            </button>
            <button
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
              className="rounded-full border border-[#895129]/25 bg-white/70 px-3 py-1.5 text-xs font-semibold text-[#895129] hover:bg-[#895129]/10 transition-colors cursor-pointer"
            >
              {muted ? "🔇 SFX Off" : "🔊 SFX On"}
            </button>
          </div>
        </div>
      </header>

      {/* Step Indicator */}
      {step !== "welcome" && (
        <div className="mx-auto flex w-full max-w-2xl items-center justify-center gap-1.5 sm:gap-3 px-4 pt-5 text-xs">
          {STEPS.map((s, idx) => {
            const active = s.id === step;
            const currentIndex = STEPS.findIndex((x) => x.id === step);
            const done = idx < currentIndex;
            return (
              <div key={s.id} className="flex items-center gap-1.5 sm:gap-3">
                <button
                  onClick={() => {
                    if (done || (s.id !== "pose" && photos.length === 4)) {
                      playClick(muted);
                      setStep(s.id);
                    }
                  }}
                  className={`flex items-center gap-1.5 font-medium transition-colors ${
                    active
                      ? "text-[#895129]"
                      : done
                      ? "text-[#895129]/75 cursor-pointer hover:text-[#895129]"
                      : "text-[#895129]/35 cursor-default"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                      active
                        ? "bg-[#895129] text-[#fefbea]"
                        : done
                        ? "bg-[#895129]/20 text-[#895129]"
                        : "border border-[#895129]/30 text-[#895129]/45"
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span>{s.label}</span>
                </button>
                {idx < STEPS.length - 1 && (
                  <span className="text-[#895129]/30">→</span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-8 sm:px-6">
        {/* WELCOME */}
        {step === "welcome" && (
          <div className="grid w-full items-center gap-10 md:grid-cols-2">
            {/* Decorative Booth Visual */}
            <div className="flex justify-center">
              <div className="relative rounded-3xl border-2 border-[#895129]/20 bg-[#895129] p-6 shadow-xl">
                <div className="rounded-xl bg-[#fefbea] px-6 py-2 text-center font-serif text-lg font-bold tracking-[0.2em] text-[#895129] shadow-inner">
                  PHOTOS
                </div>
                <div className="mt-4 flex items-center gap-4">
                  <div className="h-56 w-40 rounded-lg border-2 border-[#fefbea]/50 bg-gradient-to-br from-[#6b3c1b] via-[#895129] to-[#4f2b12] shadow-inner flex flex-col items-center justify-center text-[#fefbea]/80">
                    <span className="text-3xl mb-2">★</span>
                    <span className="text-[11px] font-semibold uppercase tracking-widest">
                      1×4 Studio
                    </span>
                  </div>
                  <div className="rounded-xl bg-[#fefbea] p-3 text-center text-[#895129] shadow">
                    <p className="text-xs font-bold leading-relaxed">
                      4 POSES
                      <br />
                      FILM FILTERS
                      <br />
                      JPG &amp; GIF
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Welcome Card */}
            <div>
              <span className="inline-block rounded-full bg-[#895129] px-5 py-2 font-serif text-xl sm:text-2xl font-bold text-[#fefbea] shadow-md -rotate-1">
                Welcome to Photoboo!
              </span>
              <div className="mt-4 rounded-3xl border border-[#895129]/15 bg-white/75 p-6 shadow-sm space-y-3 text-sm leading-relaxed text-[#5c3d24]">
                <p>
                  A cozy photo booth moment whenever you feel like it. Strike 4
                  poses, layer nostalgic film filters and effects, and pick a
                  patterned strip design.
                </p>
                <p>
                  Everything runs <strong className="text-[#895129]">directly in your browser</strong>—no accounts, no uploads, and completely private.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => {
                    playClick(muted);
                    setStep("pose");
                  }}
                  className="rounded-full bg-[#895129] px-8 py-3.5 text-sm font-semibold text-[#fefbea] shadow-md hover:bg-[#70401f] active:scale-[0.98] transition-all cursor-pointer"
                >
                  Enter Booth ★
                </button>
                <button
                  onClick={() => {
                    playClick(muted);
                    setShowWhatsNew(true);
                  }}
                  className="rounded-full border border-[#895129]/30 bg-white/70 px-5 py-3.5 text-sm font-semibold text-[#895129] hover:bg-[#895129]/10 transition-colors cursor-pointer"
                >
                  See v2 Updates
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 1: POSE / CAMERA */}
        {step === "pose" && (
          <div className="grid w-full items-start gap-8 md:grid-cols-[1fr_220px]">
            <div className="rounded-3xl border border-[#895129]/15 bg-white/75 p-4 sm:p-5 shadow-sm">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#2c1a0e]">
                {cameraError ? (
                  <div className="flex h-full flex-col items-center justify-center p-6 text-center text-[#fefbea]">
                    <p className="text-sm leading-relaxed max-w-sm">
                      {cameraError}
                    </p>
                    <button
                      onClick={startCamera}
                      className="mt-4 rounded-full bg-[#fefbea] px-5 py-2 text-xs font-semibold text-[#895129] cursor-pointer"
                    >
                      Retry Camera
                    </button>
                  </div>
                ) : (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`h-full w-full object-cover transition-transform ${
                      mirrored ? "-scale-x-100" : ""
                    }`}
                    style={{ filter: activeFilter.css }}
                  />
                )}

                {countdown !== null && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                    <span className="font-serif text-8xl font-bold text-[#fefbea] drop-shadow-lg">
                      {countdown}
                    </span>
                  </div>
                )}

                {flash && (
                  <div className="pointer-events-none absolute inset-0 bg-[#fefbea]" />
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-xs font-semibold text-[#895129] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={mirrored}
                    onChange={(e) => {
                      playClick(muted);
                      setMirrored(e.target.checked);
                    }}
                    className="h-4 w-4 accent-[#895129]"
                  />
                  Mirror Camera
                </label>

                <button
                  onClick={runFourShotSequence}
                  disabled={isCapturing || !!cameraError}
                  className="rounded-full bg-[#895129] px-7 py-3 text-sm font-semibold text-[#fefbea] shadow-md hover:bg-[#70401f] disabled:opacity-50 transition-all cursor-pointer"
                >
                  {isCapturing ? "Striking poses..." : "Start 4 Shots"}
                </button>
              </div>
            </div>

            <div className="flex flex-col items-center">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#895129]/75">
                Live Strip ({photos.length}/4)
              </p>
              {renderStripPreview(true)}
            </div>
          </div>
        )}

        {/* STEP 2: TWEAK (FILTERS & EFFECTS) */}
        {step === "tweak" && (
          <div className="grid w-full items-start gap-8 md:grid-cols-[1fr_1fr]">
            <div className="flex justify-center">{renderStripPreview()}</div>

            <div className="rounded-3xl border border-[#895129]/15 bg-white/80 p-6 shadow-sm space-y-6">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#895129]">
                  1. Choose Film Filter
                </h2>
                <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {FILTERS.map((f) => (
                    <button
                      key={f.id}
                      onClick={() => {
                        playClick(muted);
                        setFilterId(f.id);
                      }}
                      className={`rounded-full px-3 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                        filterId === f.id
                          ? "bg-[#895129] text-[#fefbea] shadow-sm"
                          : "border border-[#895129]/25 bg-[#fefbea] text-[#895129] hover:bg-[#895129]/10"
                      }`}
                    >
                      {f.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#895129]">
                  2. Layer Effects
                </h2>
                <div className="mt-3 space-y-2.5">
                  {[
                    { key: "grain", label: "Film Grain" },
                    { key: "lightLeak", label: "Light Leaks" },
                    { key: "vignette", label: "Soft Vignette" },
                  ].map((fx) => (
                    <button
                      key={fx.key}
                      onClick={() => {
                        playClick(muted);
                        setEffects((prev) => ({
                          ...prev,
                          [fx.key]: !prev[fx.key],
                        }));
                      }}
                      className="flex w-full items-center justify-between rounded-2xl border border-[#895129]/20 bg-[#fefbea]/80 px-4 py-3 text-sm font-medium text-[#4a2c16] hover:bg-[#895129]/5 transition-colors cursor-pointer"
                    >
                      <span>{fx.label}</span>
                      <span
                        className={`flex h-6 w-11 items-center rounded-full p-1 transition-colors ${
                          effects[fx.key] ? "bg-[#895129]" : "bg-[#895129]/25"
                        }`}
                      >
                        <span
                          className={`h-4 w-4 rounded-full bg-[#fefbea] shadow transition-transform ${
                            effects[fx.key] ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => {
                    playClick(muted);
                    setPhotos([]);
                    setStep("pose");
                  }}
                  className="rounded-full border border-[#895129]/30 px-5 py-2.5 text-xs font-semibold text-[#895129] hover:bg-[#895129]/10 cursor-pointer"
                >
                  ← Retake
                </button>
                <button
                  onClick={() => {
                    playClick(muted);
                    setStep("strip");
                  }}
                  className="rounded-full bg-[#895129] px-7 py-2.5 text-xs font-semibold text-[#fefbea] shadow-md hover:bg-[#70401f] cursor-pointer"
                >
                  Next: Strip Design →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: STRIP DESIGN */}
        {step === "strip" && (
          <div className="grid w-full items-start gap-8 md:grid-cols-[1fr_1fr]">
            <div className="flex justify-center">{renderStripPreview()}</div>

            <div className="rounded-3xl border border-[#895129]/15 bg-white/80 p-6 shadow-sm">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#895129]">
                Pick Your Strip Design
              </h2>
              <div className="mt-3 space-y-2.5">
                {STRIP_DESIGNS.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => {
                      playClick(muted);
                      setDesignId(d.id);
                    }}
                    className={`flex w-full items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left text-sm font-medium transition-all cursor-pointer ${
                      designId === d.id
                        ? "border-[#895129] bg-[#895129]/10 text-[#4a2c16] shadow-sm"
                        : "border-[#895129]/20 bg-[#fefbea]/70 text-[#5c3d24] hover:bg-[#895129]/5"
                    }`}
                  >
                    <span
                      className="h-8 w-8 shrink-0 rounded-lg border border-[#895129]/25 shadow-inner"
                      style={d.previewStyle}
                    />
                    <span>{d.name}</span>
                  </button>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between">
                <button
                  onClick={() => {
                    playClick(muted);
                    setStep("tweak");
                  }}
                  className="rounded-full border border-[#895129]/30 px-5 py-2.5 text-xs font-semibold text-[#895129] hover:bg-[#895129]/10 cursor-pointer"
                >
                  ← Back
                </button>
                <button
                  onClick={() => {
                    playClick(muted);
                    setStep("export");
                  }}
                  className="rounded-full bg-[#895129] px-7 py-2.5 text-xs font-semibold text-[#fefbea] shadow-md hover:bg-[#70401f] cursor-pointer"
                >
                  Next: Save &amp; Share →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: EXPORT */}
        {step === "export" && (
          <div className="grid w-full items-center gap-8 md:grid-cols-[1fr_1fr]">
            <div className="flex justify-center">
              {stripPreviewUrl ? (
                <img
                  src={stripPreviewUrl}
                  alt="Final Photoboo Strip"
                  className="w-[240px] sm:w-[265px] rounded-lg shadow-xl border border-[#895129]/15"
                />
              ) : (
                renderStripPreview()
              )}
            </div>

            <div className="rounded-3xl border border-[#895129]/15 bg-white/80 p-6 sm:p-7 shadow-sm">
              <span className="inline-block rounded-full bg-[#895129] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#fefbea]">
                Ready to save
              </span>
              <h2 className="mt-3 font-serif text-2xl font-bold text-[#895129]">
                Your strip is printed!
              </h2>
              <p className="mt-1.5 text-sm text-[#5c3d24]/85">
                Download a high-resolution JPG strip or an animated 4-frame GIF
                flipbook. Nothing leaves your device.
              </p>

              <div className="mt-6 space-y-3">
                <button
                  onClick={handleDownloadJpg}
                  disabled={isExporting}
                  className="w-full rounded-full bg-[#895129] py-3 text-sm font-semibold text-[#fefbea] shadow-md hover:bg-[#70401f] disabled:opacity-60 cursor-pointer"
                >
                  {isExporting ? "Preparing..." : "Download JPG Strip"}
                </button>
                <button
                  onClick={handleDownloadGif}
                  disabled={isExporting}
                  className="w-full rounded-full bg-[#5e3519] py-3 text-sm font-semibold text-[#fefbea] shadow-sm hover:bg-[#4a2812] disabled:opacity-60 cursor-pointer"
                >
                  Download Animated GIF
                </button>
                <button
                  onClick={handleShare}
                  className="w-full rounded-full border border-[#895129]/30 bg-[#fefbea] py-3 text-sm font-semibold text-[#895129] hover:bg-[#895129]/10 cursor-pointer"
                >
                  Share to Phone / Apps
                </button>
              </div>

              <div className="mt-5 flex items-center justify-between text-xs font-semibold">
                <button
                  onClick={() => {
                    playClick(muted);
                    setStep("strip");
                  }}
                  className="text-[#895129]/80 hover:text-[#895129] cursor-pointer"
                >
                  ← Change Design
                </button>
                <button
                  onClick={() => {
                    playClick(muted);
                    setPhotos([]);
                    setStep("pose");
                  }}
                  className="text-[#895129] hover:underline cursor-pointer"
                >
                  Take Another Strip
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="py-4 text-center text-xs text-[#895129]/60">
        Photoboo v2 • 100% private &amp; client-side
      </footer>

      <WhatsNewModal
        isOpen={showWhatsNew}
        onClose={() => setShowWhatsNew(false)}
      />
    </div>
  );
}
