import { useEffect, useRef, useState } from "react"
import { BrowserMultiFormatReader, type IScannerControls } from "@zxing/browser"
import { Barcode as BarcodeIcon, CameraOff } from "lucide-react"

type Props = {
  onDetected: (text: string) => void
  active?: boolean
  onError?: (msg: string) => void
  className?: string
}

export default function BarcodeScanner({ onDetected, active = true, onError, className }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const controlsRef = useRef<IScannerControls | null>(null)
  const [err, setErr] = useState<string>("")

  useEffect(() => {
    let stopped = false
    async function start() {
      setErr("")
      if (!active || !videoRef.current) return
      try {
        const reader = new BrowserMultiFormatReader()
        const controls = await reader.decodeFromVideoDevice(
          undefined, // default camera
          videoRef.current,
          (result, _error, controls) => {
            if (result && !stopped) {
              // Hentikan setelah dapat hasil agar tidak dobel
              controls.stop()
              controlsRef.current = null
              onDetected(result.getText())
            }
            // error decoding dibiarkan; lib akan retry otomatis
          }
        )
        controlsRef.current = controls
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (e: any) {
        const msg = e?.message || "Tidak dapat mengakses kamera. Pastikan izin kamera diizinkan."
        setErr(msg)
        onError?.(msg)
      }
    }
    start()
    return () => {
      stopped = true
      controlsRef.current?.stop()
      controlsRef.current = null
    }
  }, [active, onDetected, onError])

  return (
    <div className={`relative overflow-hidden rounded-lg border ${className || ""}`}>
      {active ? (
        <video ref={videoRef} className="block h-56 w-full bg-black object-cover" muted playsInline />
      ) : (
        <div className="flex h-56 w-full items-center justify-center bg-muted/40">
          <BarcodeIcon className="h-8 w-8 text-muted-foreground" />
        </div>
      )}
      {err && (
        <div className="absolute inset-x-0 bottom-0 m-2 flex items-center gap-2 rounded-md bg-destructive/90 px-3 py-2 text-xs text-destructive-foreground">
          <CameraOff className="h-3.5 w-3.5" /> {err}
        </div>
      )}
      <div className="pointer-events-none absolute inset-0">
        {/* overlay frame */}
        <div className="absolute inset-6 rounded-md ring-2 ring-primary/60" />
      </div>
    </div>
  )
}
