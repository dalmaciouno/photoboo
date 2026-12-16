import React, { useEffect, useRef, useState } from "react";
import { Camera, FlipHorizontal, AlertCircle, Sparkles } from "lucide-react";

export default function CameraBooth({ onComplete }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [permissionState, setPermissionState] = useState("prompt"); // prompt | granted | denied
  const [isMirrored, setIsMirrored] = useState(true);
  const [isCapturing, setIsCapturing] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [flash, setFlash] = useState(false);
  const [shotsTaken, setShotsTaken] = useState([]);

  const requestCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      setPermissionState("granted");
    } catch {
      setPermissionState("denied");
    }
  };

  useEffect(() => {
    if (permissionState === "granted" && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [permissionState]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const captureSingleFrame = () => {
    const video = videoRef.current;
    if (!video) return null;

    const targetRatio = 4 / 3;
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const videoRatio = vw / vh;

    let sx = 0, sy = 0, sWidth = vw, sHeight = vh;
    if (videoRatio > targetRatio) {
      sWidth = vh * targetRatio;
      sx = (vw - sWidth) / 2;
    } else {
      sHeight = vw / targetRatio;
      sy = (vh - sHeight) / 2;
    }

    const canvas = document.createElement("canvas");
    canvas.width = 720;
    canvas.height = 540;
    const ctx = canvas.getContext("2d");

    if (isMirrored) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, sx, sy, sWidth, sHeight, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/png");
  };

  const startFourShotSession = async () => {
    if (isCapturing) return;
    setIsCapturing(true);
    setShotsTaken([]);
    const captured = [];

    for (let shot = 1; shot <= 4; shot++) {
      for (let sec = 3; sec >= 1; sec--) {
        setCountdown(sec);
        await new Promise((r) => setTimeout(r, 1000));
      }
      setCountdown(null);
      setFlash(true);
      setTimeout(() => setFlash(false), 180);

      const frame = captureSingleFrame();
      if (frame) {
        captured.push(frame);
        setShotsTaken([...captured]);
      }
      await new Promise((r) => setTimeout(r, 450));
    }

    setIsCapturing(false);
    onComplete(captured);
  };

  if (permissionState === "prompt") {
    return (
      <div className="max-w-md mx-auto bg-white border-4 border-zinc-900 shadow-[8px_8px_0px_#18181B] p-6 text-center space-y-4">
        <div className="w-14 h-14 mx-auto bg-pink-300 border-2 border-zinc-900 flex items-center justify-center">
          <Camera className="w-7 h-7" />
        </div>
        <h2 className="font-['Silkscreen'] text-xl font-bold">CAMERA ACCESS</h2>
        <p className="text-sm text-zinc-700">
          Allow camera permission to step inside the booth. Your photos stay 100% on your device and are never uploaded.
        </p>
        <button
          onClick={requestCamera}
          className="w-full py-3 bg-pink-400 hover:bg-pink-500 border-2 border-zinc-900 font-['Silkscreen'] font-bold shadow-[4px_4px_0px_#18181B] active:translate-x-0.5 active:translate-y-0.5 transition"
        >
          ENABLE CAMERA
        </button>
      </div>
    );
  }

  if (permissionState === "denied") {
    return (
      <div className="max-w-md mx-auto bg-white border-4 border-zinc-900 shadow-[8px_8px_0px_#18181B] p-6 text-center space-y-4">
        <AlertCircle className="w-12 h-12 mx-auto text-red-600" />
        <h2 className="font-['Silkscreen'] text-lg font-bold">CAMERA BLOCKED</h2>
        <p className="text-sm text-zinc-700">
          Please enable camera permissions in your browser address bar settings, then tap retry below.
        </p>
        <button
          onClick={requestCamera}
          className="px-6 py-2.5 bg-yellow-300 border-2 border-zinc-900 font-['Silkscreen'] text-sm font-bold shadow-[4px_4px_0px_#18181B]"
        >
          RETRY CAMERA
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div className="bg-white border-4 border-zinc-900 shadow-[8px_8px_0px_#18181B] p-3">
        {/* Top Status Bar */}
        <div className="flex items-center justify-between mb-2 px-1 font-['Silkscreen'] text-xs">
          <span className="flex items-center gap-1.5 text-pink-600 font-bold">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" /> LIVE BOOTH
          </span>
          <span>SHOTS: {shotsTaken.length} / 4</span>
        </div>

        {/* 4:3 Viewfinder */}
        <div className="relative aspect-[4/3] bg-zinc-950 border-2 border-zinc-900 overflow-hidden">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover transition-transform duration-200 ${
              isMirrored ? "-scale-x-100" : "scale-x-100"
            }`}
          />

          {countdown !== null && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/25">
              <span className="font-['Silkscreen'] text-7xl font-bold text-white drop-shadow-[4px_4px_0px_#EC4899]">
                {countdown}
              </span>
            </div>
          )}

          {flash && <div className="absolute inset-0 bg-white z-20" />}
        </div>

        {/* Mirror Option Below Viewfinder */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={isCapturing}
            onClick={() => setIsMirrored((prev) => !prev)}
            className="flex items-center gap-2 px-3 py-2 text-xs font-bold bg-zinc-100 hover:bg-zinc-200 border-2 border-zinc-900 disabled:opacity-50"
          >
            <FlipHorizontal className="w-4 h-4" />
            Mirror: {isMirrored ? "ON (Selfie)" : "OFF (True)"}
          </button>

          <button
            type="button"
            disabled={isCapturing}
            onClick={startFourShotSession}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-pink-400 hover:bg-pink-500 disabled:bg-zinc-300 border-2 border-zinc-900 font-['Silkscreen'] text-sm font-bold shadow-[4px_4px_0px_#18181B] active:translate-x-0.5 active:translate-y-0.5 transition"
          >
            <Sparkles className="w-4 h-4" />
            {isCapturing ? "POSING..." : "START 4 SHOTS"}
          </button>
        </div>
      </div>
    </div>
  );
}