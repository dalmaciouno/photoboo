import React, { useState } from "react";
import { Download, Share2, RotateCcw, ArrowRight, CheckCircle2 } from "lucide-react";
import CameraBooth from "./components/CameraBooth";
import { BOOTH_NAME, FILTERS, STRIP_THEMES } from "./constants/presets";
import { generateStripJpg, generateFlipbookGif } from "./utils/stripRenderer";

export default function App() {
  // Steps: landing -> booth -> customize -> thankyou
  const [step, setStep] = useState("landing");
  const [photos, setPhotos] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState(FILTERS[0]);
  const [selectedTheme, setSelectedTheme] = useState(STRIP_THEMES[0]);
  const [isExporting, setIsExporting] = useState(false);

  const handleCaptureComplete = (capturedPhotos) => {
    setPhotos(capturedPhotos);
    setStep("customize");
  };

  const triggerBlobDownload = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadJpg = async () => {
    setIsExporting(true);
    const blob = await generateStripJpg(photos, selectedFilter.cssFilter, selectedTheme);
    triggerBlobDownload(blob, `retrosnap-strip-${Date.now()}.jpg`);
    setIsExporting(false);
  };

  const handleDownloadGif = async () => {
    setIsExporting(true);
    const blob = await generateFlipbookGif(photos, selectedFilter.cssFilter, selectedTheme);
    triggerBlobDownload(blob, `retrosnap-flipbook-${Date.now()}.gif`);
    setIsExporting(false);
  };

  const handleNativeShare = async () => {
    setIsExporting(true);
    try {
      const blob = await generateStripJpg(photos, selectedFilter.cssFilter, selectedTheme);
      const file = new File([blob], "retrosnap-strip.jpg", { type: "image/jpeg" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: BOOTH_NAME,
          text: "Check out my photobooth strip!",
          files: [file],
        });
      } else {
        triggerBlobDownload(blob, `retrosnap-strip-${Date.now()}.jpg`);
      }
    } finally {
      setIsExporting(false);
    }
  };

  const resetSession = () => {
    setPhotos([]);
    setSelectedFilter(FILTERS[0]);
    setSelectedTheme(STRIP_THEMES[0]);
    setStep("booth");
  };

  return (
    <div className="min-h-screen font-['Space_Grotesk'] flex flex-col justify-between p-4 md:p-8">
      {/* Header */}
      <header className="max-w-4xl w-full mx-auto flex items-center justify-between border-b-4 border-zinc-900 pb-3 mb-6">
        <span className="font-['Silkscreen'] text-lg md:text-xl font-bold tracking-tight">
          {BOOTH_NAME}
        </span>
        <span className="text-xs font-bold px-2.5 py-1 bg-yellow-300 border-2 border-zinc-900">
          100% PRIVATE • NO UPLOADS
        </span>
      </header>

      <main className="max-w-4xl w-full mx-auto flex-1 flex items-center justify-center">
        {/* STEP 1: LANDING PAGE */}
        {step === "landing" && (
          <div className="max-w-xl bg-white border-4 border-zinc-900 shadow-[10px_10px_0px_#18181B] p-6 md:p-10 space-y-6">
            <div className="inline-block px-3 py-1 bg-cyan-300 border-2 border-zinc-900 font-['Silkscreen'] text-xs font-bold">
              EST. 2004 // DIGITAL PHOTOBOOTH
            </div>
            <h1 className="font-['Silkscreen'] text-3xl md:text-4xl font-bold leading-tight">
              CLASSIC 1x4 PHOTO STRIPS IN YOUR BROWSER.
            </h1>
            <p className="text-zinc-700 text-base">
              Strike 4 poses with your favorite people, style your shots with nostalgic Y2K filters, and save your custom strip as a high-res JPG or animated flipbook GIF.
            </p>

            {/* How it works */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-center text-xs font-bold">
              {["1. 4-Shot Pose", "2. Retro Filter", "3. Strip Design", "4. JPG or GIF"].map((item) => (
                <div key={item} className="p-2.5 bg-pink-100 border-2 border-zinc-900">
                  {item}
                </div>
              ))}
            </div>

            <button
              onClick={() => setStep("booth")}
              className="w-full py-4 bg-pink-400 hover:bg-pink-500 border-4 border-zinc-900 font-['Silkscreen'] text-lg font-bold shadow-[6px_6px_0px_#18181B] flex items-center justify-center gap-2 active:translate-x-0.5 active:translate-y-0.5 transition"
            >
              GET STARTED <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* STEP 2: CAMERA BOOTH */}
        {step === "booth" && <CameraBooth onComplete={handleCaptureComplete} />}

        {/* STEPS 3, 4 & 5: FILTER, STRIP DESIGN & EXPORT */}
        {step === "customize" && (
          <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            {/* Live 1x4 Vertical Strip Preview */}
            <div className="md:col-span-5 flex justify-center">
              <div
                style={{ backgroundColor: selectedTheme.bg, borderColor: selectedTheme.border }}
                className="w-64 p-3.5 border-4 shadow-[8px_8px_0px_#18181B] space-y-2.5 transition-colors"
              >
                {photos.map((src, idx) => (
                  <div
                    key={idx}
                    style={{ borderColor: selectedTheme.border }}
                    className="aspect-[4/3] border-2 overflow-hidden bg-zinc-900"
                  >
                    <img
                      src={src}
                      alt={`Shot ${idx + 1}`}
                      style={{ filter: selectedFilter.cssFilter }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
                <div className="pt-2 pb-1 text-center">
                  <p
                    style={{ color: selectedTheme.text }}
                    className="font-['Silkscreen'] text-xs font-bold tracking-wider"
                  >
                    {BOOTH_NAME}
                  </p>
                  <p style={{ color: selectedTheme.accent }} className="text-[10px] font-bold mt-0.5">
                    ★ {new Date().toLocaleDateString()} ★
                  </p>
                </div>
              </div>
            </div>

            {/* Customization & Download Controls */}
            <div className="md:col-span-7 bg-white border-4 border-zinc-900 shadow-[8px_8px_0px_#18181B] p-6 space-y-6">
              {/* Filter Picker */}
              <div>
                <h2 className="font-['Silkscreen'] text-sm font-bold mb-2.5">1. CHOOSE FILTER</h2>
                <div className="flex flex-wrap gap-2">
                  {FILTERS.map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setSelectedFilter(f)}
                      className={`px-3 py-1.5 text-xs font-bold border-2 border-zinc-900 transition ${
                        selectedFilter.id === f.id
                          ? "bg-yellow-300 shadow-[3px_3px_0px_#18181B]"
                          : "bg-zinc-100 hover:bg-zinc-200"
                      }`}
                    >
                      {f.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Strip Design Picker */}
              <div>
                <h2 className="font-['Silkscreen'] text-sm font-bold mb-2.5">2. CHOOSE STRIP DESIGN</h2>
                <div className="grid grid-cols-2 gap-2.5">
                  {STRIP_THEMES.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setSelectedTheme(t)}
                      className={`flex items-center gap-2.5 p-2.5 text-xs font-bold border-2 border-zinc-900 text-left ${
                        selectedTheme.id === t.id
                          ? "bg-pink-200 shadow-[3px_3px_0px_#18181B]"
                          : "bg-white hover:bg-zinc-50"
                      }`}
                    >
                      <span
                        style={{ backgroundColor: t.bg, borderColor: t.border }}
                        className="w-5 h-5 border-2 shrink-0"
                      />
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Export & Share Actions */}
              <div className="pt-2 border-t-2 border-zinc-200 space-y-3">
                <h2 className="font-['Silkscreen'] text-sm font-bold">3. SAVE OR SHARE</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    disabled={isExporting}
                    onClick={handleDownloadJpg}
                    className="py-3 px-4 bg-cyan-300 hover:bg-cyan-400 border-2 border-zinc-900 font-['Silkscreen'] text-xs font-bold shadow-[4px_4px_0px_#18181B] flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" /> DOWNLOAD JPG
                  </button>
                  <button
                    disabled={isExporting}
                    onClick={handleDownloadGif}
                    className="py-3 px-4 bg-yellow-300 hover:bg-yellow-400 border-2 border-zinc-900 font-['Silkscreen'] text-xs font-bold shadow-[4px_4px_0px_#18181B] flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" /> DOWNLOAD GIF
                  </button>
                </div>

                <button
                  disabled={isExporting}
                  onClick={handleNativeShare}
                  className="w-full py-2.5 px-4 bg-zinc-100 hover:bg-zinc-200 border-2 border-zinc-900 font-bold text-xs flex items-center justify-center gap-2"
                >
                  <Share2 className="w-4 h-4" /> SHARE TO PHONE / APPS
                </button>

                <div className="pt-3 flex items-center justify-between gap-3">
                  <button
                    onClick={resetSession}
                    className="text-xs font-bold underline flex items-center gap-1 text-zinc-600 hover:text-zinc-900"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Retake Photos
                  </button>
                  <button
                    onClick={() => setStep("thankyou")}
                    className="px-5 py-2.5 bg-pink-400 hover:bg-pink-500 border-2 border-zinc-900 font-['Silkscreen'] text-xs font-bold shadow-[4px_4px_0px_#18181B]"
                  >
                    DONE →
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 6: THANK YOU PAGE */}
        {step === "thankyou" && (
          <div className="max-w-md bg-white border-4 border-zinc-900 shadow-[10px_10px_0px_#18181B] p-8 text-center space-y-5">
            <CheckCircle2 className="w-14 h-14 mx-auto text-pink-500" />
            <h2 className="font-['Silkscreen'] text-2xl font-bold">THANKS FOR VISITING!</h2>
            <p className="text-sm text-zinc-700">
              We hope you love your photo strip! Your session photos have been cleared from memory for your privacy.
            </p>
            <button
              onClick={resetSession}
              className="w-full py-3.5 bg-cyan-300 hover:bg-cyan-400 border-2 border-zinc-900 font-['Silkscreen'] text-sm font-bold shadow-[4px_4px_0px_#18181B]"
            >
              TAKE ANOTHER STRIP
            </button>
          </div>
        )}
      </main>

      <footer className="max-w-4xl w-full mx-auto text-center text-xs text-zinc-600 pt-8">
        Built with React + HTML5 Canvas • Client-Side Media Processing
      </footer>
    </div>
  );
}