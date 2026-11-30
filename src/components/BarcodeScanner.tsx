"use client";

import { useEffect, useRef, useState } from "react";

interface BarcodeScannerProps {
  onDetectedCode: (code: string) => void;
}

export default function BarcodeScanner({ onDetectedCode }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraStatus, setCameraStatus] = useState<string>(
    "Menyiapkan kamera..."
  );
  const [manualCode, setManualCode] = useState("");
  const lastCodeRef = useRef<string>("");

  useEffect(() => {
    let stream: MediaStream | null = null;
    let frameId = 0;
    let active = true;

    async function startCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraStatus(
          "Kamera tidak didukung di browser ini. Silakan ketik kode barang di bawah."
        );
        return;
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });

        if (!active || !videoRef.current) return;
        videoRef.current.srcObject = stream;
        await videoRef.current.play();

        const DetectorCtor = (
          window as unknown as {
            BarcodeDetector?: new () => {
              detect: (
                source: HTMLVideoElement
              ) => Promise<Array<{ rawValue?: string }>>;
            };
          }
        ).BarcodeDetector;

        if (!DetectorCtor) {
          setCameraStatus(
            "Kamera aktif. Arahkan ke barcode/label atau ketik kode di bawah."
          );
          return;
        }

        const detector = new DetectorCtor();
        setCameraStatus("Kamera siap. Arahkan ke barcode barang terjual.");

        const scanLoop = async () => {
          if (!active || !videoRef.current) return;
          try {
            const barcodes = await detector.detect(videoRef.current);
            const raw = barcodes[0]?.rawValue?.trim();
            if (raw && raw !== lastCodeRef.current) {
              lastCodeRef.current = raw;
              onDetectedCode(raw);
              setTimeout(() => {
                lastCodeRef.current = "";
              }, 2000);
            }
          } catch {
            // Abaikan error frame tunggal saat fokus
          }
          frameId = requestAnimationFrame(scanLoop);
        };

        frameId = requestAnimationFrame(scanLoop);
      } catch {
        setCameraStatus(
          "Izin kamera belum aktif. Anda tetap bisa ketik kode barang di bawah."
        );
      }
    }

    startCamera();

    return () => {
      active = false;
      cancelAnimationFrame(frameId);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [onDetectedCode]);

  function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!manualCode.trim()) return;
    onDetectedCode(manualCode.trim());
  }

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-2xl border-2 border-slate-300 bg-slate-900">
        <video
          ref={videoRef}
          playsInline
          muted
          className="h-56 w-full object-cover"
        />
        <div className="bg-slate-800 px-4 py-3 text-base font-medium text-amber-200">
          {cameraStatus}
        </div>
      </div>

      <form
        onSubmit={handleManualSubmit}
        className="rounded-2xl border-2 border-slate-200 bg-white p-4 space-y-3"
      >
        <label
          htmlFor="manual-code"
          className="block text-lg font-bold text-slate-900"
        >
          Atau Ketik Kode Barang
        </label>
        <input
          id="manual-code"
          type="text"
          value={manualCode}
          onChange={(e) => setManualCode(e.target.value)}
          placeholder="Contoh: FRN-001"
          className="min-h-[52px] w-full rounded-xl border-2 border-slate-300 px-4 text-lg text-slate-900"
        />
        <button
          type="submit"
          className="min-h-[54px] w-full rounded-xl bg-amber-600 px-5 text-lg font-bold text-white hover:bg-amber-700"
        >
          Cari Barang Ini
        </button>
      </form>
    </div>
  );
}
