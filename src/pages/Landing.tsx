import { ArrowRight } from "lucide-react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"

export default function Landing() {
  return (
    <div className="min-h-dvh w-full bg-gradient-to-b from-background to-secondary">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-6 py-16 md:grid-cols-2 md:py-24">
        <div className="space-y-6">
          <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
            Toko Ibu Encih
          </h1>
          <p className="text-muted-foreground text-lg">
            Sistem Point of Sales modern untuk toko harian—cepat, rapi, dan real-time.
          </p>
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button size="lg">
                Masuk
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <a href="#fitur" className="text-sm text-muted-foreground hover:underline">Lihat fitur</a>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <img
            src="/toko.png"
            alt="POS preview"
            className="aspect-video w-full rounded-lg object-cover"
          />
          <div className="mt-4 text-sm text-muted-foreground">Dashboard analitik real-time, transaksi cepat, dan laporan keuntungan.</div>
        </div>
      </div>
    </div>
  )
}
