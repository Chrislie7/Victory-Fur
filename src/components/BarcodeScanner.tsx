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

export default function BarcodeScanner({
  onDetectedCode,
  title = "Kamera Pemindai Barcode",
  helperText = "Arahkan kamera ke label/barcode barang, atau ambil foto barcode / ketik kode di bawah.",
  manualPlaceholder = "Contoh: FRN-001",
  submitLabel = "Gunakan Kode Ini",
}: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraActive, setCameraActive] = useState(true);
  const [cameraStatus, setCameraStatus] = useState<string>(
    "Menyiapkan kamera..."
  );
  const [manualCode, setManualCode] = useState("");
  const lastCodeRef = useRef<string>("");

  const emitCode = useCallback(
    (rawCode: string) => {
      const cleaned = rawCode.trim();
      if (!cleaned) return;
      if (cleaned === lastCodeRef.current) return;
      lastCodeRef.current = cleaned;
      onDetectedCode(cleaned);
      setTimeout(() => {
        lastCodeRef.current = "";
      }, 2000);
    },
    [onDetectedCode]
  );

  useEffect(() => {
    if (!cameraActive) {
      setCameraStatus("Kamera dijeda. Anda bisa menyalakan lagi atau ketik kode.");
      return;
    }

    let stream: MediaStream | null = null;
    let rafId = 0;
    let cancelled = false;
    const zxingReader = new BrowserMultiFormatReader();

    async function startScan() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraStatus(
          "Kamera langsung tidak didukung di browser ini. Silakan pakai Foto Barcode atau ketik kode di bawah."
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

          setCameraStatus(
            "Kamera aktif (BarcodeDetector). Arahkan ke barcode barang."
          );

          const detectFrame = async () => {
            if (cancelled || !videoRef.current || !detector) return;
            try {
              if (videoRef.current.readyState >= 2) {
                const results = await detector.detect(videoRef.current);
                const raw = results[0]?.rawValue?.trim();
                if (raw) {
                  emitCode(raw);
                }
              }
            } catch {
              // Abaikan error frame tunggal saat fokus
            }
            rafId = requestAnimationFrame(detectFrame);
          };

          rafId = requestAnimationFrame(detectFrame);
        } else {
          setCameraStatus(
            "Kamera aktif (ZXing). Arahkan ke barcode atau QR barang."
          );
          await zxingReader.decodeFromVideoElement(
            videoRef.current,
            (result) => {
              if (cancelled) return;
              const text = result?.getText()?.trim();
              if (text) {
                emitCode(text);
              }
            }
          );
        }
      } catch {
        setCameraStatus(
          "Kamera belum bisa dibuka (cek izin kamera/HTTPS). Gunakan Foto Barcode atau ketik kode di bawah."
        );
      }
    }

    startScan();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [cameraActive, emitCode]);

  async function handlePhotoBarcode(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setCameraStatus("Membaca barcode dari foto...");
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
          emitCode(found[0].rawValue);
          setCameraStatus(`Barcode terbaca: ${found[0].rawValue}`);
          return;
        }
      }

      const reader = new BrowserMultiFormatReader();
      const res = await reader.decodeFromImageUrl(imgUrl);
      if (res?.getText()) {
        emitCode(res.getText());
        setCameraStatus(`Barcode terbaca: ${res.getText()}`);
        return;
      }

      setCameraStatus(
        "Barcode belum jelas pada foto. Coba foto lebih dekat/terang atau ketik kode manual."
      );
    } catch {
      setCameraStatus(
        "Tidak dapat membaca barcode dari foto tersebut. Silakan ketik kode secara manual."
      );
    } finally {
      URL.revokeObjectURL(imgUrl);
      e.target.value = "";
    }
  }

  function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!manualCode.trim()) return;
    onDetectedCode(manualCode.trim());
  }

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-2xl border-2 border-slate-300 bg-slate-900 shadow-sm">
        <div className="flex items-center justify-between gap-2 bg-slate-800 px-4 py-3">
          <span className="text-base font-bold text-white">{title}</span>
          <button
            type="button"
            onClick={() => setCameraActive((prev) => !prev)}
            className="min-h-[44px] rounded-xl bg-amber-500 px-4 text-sm font-extrabold text-slate-950 hover:bg-amber-400"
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
            <div className="pointer-events-none absolute inset-6 rounded-2xl border-2 border-dashed border-amber-400/90" />
          </div>
        ) : (
          <div className="flex h-44 items-center justify-center bg-slate-900 px-4 text-center text-base text-slate-300">
            Kamera sedang dimatikan.
          </div>
        )}

        <div className="bg-slate-800 px-4 py-3.5 text-base font-medium text-amber-200">
          {cameraStatus}
        </div>
      </div>

      <p className="text-base text-slate-700">{helperText}</p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border-2 border-slate-200 bg-white p-4 space-y-2.5">
          <label
            htmlFor="photo-barcode-input"
            className="block text-base font-extrabold text-slate-900"
          >
            📷 Scan dari Foto / Kamera
          </label>
          <p className="text-sm text-slate-600">
            Jepret atau pilih foto barcode bila kamera langsung sulit fokus.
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
          className="rounded-2xl border-2 border-slate-200 bg-white p-4 space-y-3"
        >
          <label
            htmlFor="manual-code"
            className="block text-base font-extrabold text-slate-900"
          >
            ⌨️ Ketik Kode Barang
          </label>
          <input
            id="manual-code"
            type="text"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder={manualPlaceholder}
            className="min-h-[52px] w-full rounded-xl border-2 border-slate-300 px-4 text-lg text-slate-900"
          />
          <button
            type="submit"
            className="min-h-[52px] w-full rounded-xl bg-amber-600 px-5 text-base font-extrabold text-white hover:bg-amber-700"
          >
            {submitLabel}
          </button>
        </form>
      </div>
    </div>
  );
}
