"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";

interface BarcodeScannerProps {
  onDetectedCode: (code: string) => void;
  title?: string;
  helperText?: string;
  manualPlaceholder?: string;
  submitLabel?: string;
}

function playScanBeep() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.14);
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 220);
  } catch {
    // Abaikan jika browser memblokir audio otomatis
  }
}

export default function BarcodeScanner({
  onDetectedCode,
  title = "Pemindai Barcode",
  helperText = "Saat barcode terbaca, akan muncul tanda alert hijau di bawah.",
  manualPlaceholder = "Contoh: FRN-001",
  submitLabel = "Gunakan Kode",
}: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraActive, setCameraActive] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string>(
    "Menyiapkan kamera..."
  );
  const [detectedAlert, setDetectedAlert] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState("");
  const lastCodeRef = useRef<string>("");

  const triggerDetected = useCallback(
    (rawCode: string, sourceLabel: string) => {
      const cleaned = rawCode.trim();
      if (!cleaned) return;
      if (cleaned === lastCodeRef.current) return;

      lastCodeRef.current = cleaned;
      playScanBeep();
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        try {
          navigator.vibrate(140);
        } catch {
          // Abaikan bila tidak didukung
        }
      }

      setDetectedAlert(`BERHASIL TERDETEKSI (${sourceLabel}): ${cleaned}`);
      onDetectedCode(cleaned);

      setTimeout(() => {
        lastCodeRef.current = "";
      }, 1800);
    },
    [onDetectedCode]
  );

  useEffect(() => {
    if (!cameraActive) {
      setStatusMessage(
        "Kamera sedang dijeda. Tekan Nyalakan Kamera atau gunakan Foto / Ketik Kode."
      );
      return;
    }

    let stream: MediaStream | null = null;
    let rafId = 0;
    let cancelled = false;
    const zxingReader = new BrowserMultiFormatReader();

    async function startScan() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatusMessage(
          "Kamera langsung tidak tersedia. Gunakan Scan dari Foto atau Ketik Kode."
        );
        return;
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        if (cancelled || !videoRef.current) return;
        videoRef.current.srcObject = stream;
        await videoRef.current.play();

        const DetectorCtor = (
          window as unknown as {
            BarcodeDetector?: new (opts?: { formats?: string[] }) => {
              detect: (
                source: HTMLVideoElement
              ) => Promise<Array<{ rawValue?: string }>>;
            };
          }
        ).BarcodeDetector;

        if (DetectorCtor) {
          let detector: {
            detect: (
              source: HTMLVideoElement
            ) => Promise<Array<{ rawValue?: string }>>;
          } | null = null;

          try {
            detector = new DetectorCtor({
              formats: [
                "ean_13",
                "ean_8",
                "upc_a",
                "upc_e",
                "code_128",
                "code_39",
                "code_93",
                "codabar",
                "itf",
                "qr_code",
                "data_matrix",
              ],
            });
          } catch {
            detector = new DetectorCtor();
          }

          setStatusMessage("Kamera aktif. Arahkan barcode ke dalam kotak.");

          const detectFrame = async () => {
            if (cancelled || !videoRef.current || !detector) return;
            try {
              if (videoRef.current.readyState >= 2) {
                const results = await detector.detect(videoRef.current);
                const raw = results[0]?.rawValue?.trim();
                if (raw) {
                  triggerDetected(raw, "Kamera");
                }
              }
            } catch {
              // Abaikan error frame tunggal saat fokus
            }
            rafId = requestAnimationFrame(detectFrame);
          };

          rafId = requestAnimationFrame(detectFrame);
        } else {
          setStatusMessage("Kamera aktif (ZXing). Arahkan barcode ke kotak.");
          await zxingReader.decodeFromVideoElement(
            videoRef.current,
            (result) => {
              if (cancelled) return;
              const text = result?.getText()?.trim();
              if (text) {
                triggerDetected(text, "Kamera");
              }
            }
          );
        }
      } catch {
        setStatusMessage(
          "Kamera belum aktif (cek izin kamera/HTTPS). Gunakan Foto Barcode atau Ketik Kode."
        );
      }
    }

    startScan();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [cameraActive, triggerDetected]);

  async function handlePhotoBarcode(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setStatusMessage("Sedang membaca barcode dari foto...");
    const imgUrl = URL.createObjectURL(file);

    try {
      const img = new Image();
      img.src = imgUrl;
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Gagal memuat gambar"));
      });

      const DetectorCtor = (
        window as unknown as {
          BarcodeDetector?: new () => {
            detect: (
              source: HTMLImageElement
            ) => Promise<Array<{ rawValue?: string }>>;
          };
        }
      ).BarcodeDetector;

      if (DetectorCtor) {
        const detector = new DetectorCtor();
        const found = await detector.detect(img);
        if (found[0]?.rawValue) {
          triggerDetected(found[0].rawValue, "Foto");
          setStatusMessage(`Barcode terbaca dari foto: ${found[0].rawValue}`);
          return;
        }
      }

      const reader = new BrowserMultiFormatReader();
      const res = await reader.decodeFromImageUrl(imgUrl);
      if (res?.getText()) {
        triggerDetected(res.getText(), "Foto");
        setStatusMessage(`Barcode terbaca dari foto: ${res.getText()}`);
        return;
      }

      setDetectedAlert(null);
      setStatusMessage(
        "Barcode belum terbaca pada foto. Coba ambil lebih dekat/terang atau ketik kode."
      );
    } catch {
      setDetectedAlert(null);
      setStatusMessage(
        "Gagal membaca barcode dari foto. Silakan ketik kode manual."
      );
    } finally {
      URL.revokeObjectURL(imgUrl);
      e.target.value = "";
    }
  }

  function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!manualCode.trim()) return;
    triggerDetected(manualCode.trim(), "Manual");
  }

  return (
    <div className="space-y-4">
      {/* Alert / Notifikasi mencolok saat barcode terdeteksi */}
      {detectedAlert && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-emerald-700 bg-emerald-600 p-4 text-white shadow-md"
        >
          <div className="space-y-0.5">
            <p className="text-xs font-black uppercase tracking-wider text-emerald-100">
              Notifikasi Deteksi Barcode
            </p>
            <p className="text-lg font-extrabold">{detectedAlert}</p>
          </div>
          <button
            type="button"
            onClick={() => setDetectedAlert(null)}
            className="min-h-[44px] rounded-xl bg-white px-4 text-sm font-extrabold text-emerald-900 hover:bg-emerald-50"
          >
            Tutup Alert
          </button>
        </div>
      )}

      {/* Kotak kamera */}
      <div
        className={`overflow-hidden rounded-2xl border-4 bg-slate-900 transition ${
          detectedAlert ? "border-emerald-500" : "border-slate-300"
        }`}
      >
        <div className="flex items-center justify-between gap-2 bg-slate-800 px-4 py-3">
          <span className="text-base font-extrabold text-white">{title}</span>
          <button
            type="button"
            onClick={() => setCameraActive((prev) => !prev)}
            className="min-h-[44px] rounded-xl bg-amber-400 px-4 text-sm font-black text-slate-950 hover:bg-amber-300"
          >
            {cameraActive ? "Matikan Kamera" : "Nyalakan Kamera"}
          </button>
        </div>

        {cameraActive ? (
          <div className="relative">
            <video
              ref={videoRef}
              playsInline
              muted
              className="h-64 w-full object-cover sm:h-72"
            />
            <div
              className={`pointer-events-none absolute inset-7 rounded-2xl border-2 border-dashed ${
                detectedAlert ? "border-emerald-400" : "border-amber-300"
              }`}
            />
          </div>
        ) : (
          <div className="flex h-40 items-center justify-center bg-slate-900 px-4 text-center text-base text-slate-300">
            Kamera sedang dimatikan.
          </div>
        )}

        <div className="border-t border-slate-700 bg-slate-900 px-4 py-3 text-base font-semibold text-amber-200">
          {statusMessage}
        </div>
      </div>

      <p className="text-base text-slate-700">{helperText}</p>

      {/* Alternatif: Scan Foto & Ketik Manual */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-300 bg-white p-4 space-y-2.5">
          <label
            htmlFor="photo-barcode-input"
            className="block text-base font-extrabold text-slate-900"
          >
            Scan dari Foto / Galeri
          </label>
          <p className="text-sm text-slate-600">
            Pilih atau foto gambar barcode bila kamera langsung sulit fokus.
          </p>
          <input
            id="photo-barcode-input"
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handlePhotoBarcode}
            className="block w-full text-sm font-semibold text-slate-800 file:mr-3 file:min-h-[44px] file:rounded-xl file:border-0 file:bg-slate-800 file:px-4 file:font-bold file:text-white"
          />
        </div>

        <form
          onSubmit={handleManualSubmit}
          className="rounded-2xl border border-slate-300 bg-white p-4 space-y-3"
        >
          <label
            htmlFor="manual-code"
            className="block text-base font-extrabold text-slate-900"
          >
            Ketik Kode Barang
          </label>
          <input
            id="manual-code"
            type="text"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder={manualPlaceholder}
            className="min-h-[50px] w-full rounded-xl border border-slate-300 px-4 text-lg text-slate-900"
          />
          <button
            type="submit"
            className="min-h-[50px] w-full rounded-xl bg-amber-700 px-5 text-base font-extrabold text-white hover:bg-amber-800"
          >
            {submitLabel}
          </button>
        </form>
      </div>
    </div>
  );
}
