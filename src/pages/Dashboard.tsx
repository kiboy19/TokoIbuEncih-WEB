import AppLayout from "@/components/AppLayout"
import { useQuery } from "@tanstack/react-query"
import { api } from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Wallet, BarChart3, Package } from "lucide-react"
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"

type Point = { bucket: string; total: number }

function useMetrics(range: "daily"|"weekly"|"monthly", metric: "revenue"|"profit") {
  return useQuery({
    queryKey: ["metrics", range, metric],
    queryFn: async () => (await api.get<Point[]>("/metrics", { params: { range, metric } })).data
  })
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function StatCard({ title, value, icon: Icon, positive = true }:{ title:string; value:number; icon:any; positive?:boolean }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between text-sm font-medium text-muted-foreground">
          {title}
          <Icon className="h-4 w-4 text-foreground" />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">Rp {Number(value).toLocaleString()}</div>
        <div className={`mt-1 text-xs ${positive ? "text-emerald-600" : "text-destructive"}`}>
          {positive ? <TrendingUp className="mr-1 inline h-3 w-3" /> : <TrendingDown className="mr-1 inline h-3 w-3" />} Real-time
        </div>
      </CardContent>
    </Card>
  )
}

function ChartBlock({ title, data }:{ title:string; data?: Point[] }) {
  return (
    <Card className="col-span-1">
      <CardHeader className="pb-0">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data || []}>
              <defs>
                <linearGradient id="c1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopOpacity={0.6}/>
                  <stop offset="95%" stopOpacity={0.05}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="bucket" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="total" strokeWidth={2} fillOpacity={1} fill="url(#c1)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

export default function Dashboard() {
  const revD = useMetrics("daily","revenue")
  const revW = useMetrics("weekly","revenue")
  const revM = useMetrics("monthly","revenue")
  const prD  = useMetrics("daily","profit")
  const prW  = useMetrics("weekly","profit")
  const prM  = useMetrics("monthly","profit")

  const sum = (arr?:Point[]) => (arr||[]).reduce((a,b)=>a + Number(b.total), 0)

  return (
    <AppLayout title="Dashboard">
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <Link to="/sales"><Button variant="secondary"><BarChart3 className="mr-2 h-4 w-4" /> Daftar Transaksi</Button></Link>
        <Link to="/products"><Button variant="secondary"><Package className="mr-2 h-4 w-4" /> Produk</Button></Link>
        <Link to="/sales/new"><Button><Wallet className="mr-2 h-4 w-4" /> Transaksi Baru</Button></Link>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard title="Penjualan Harian (Revenue)" value={sum(revD.data)} icon={Wallet} />
        <StatCard title="Penjualan Mingguan (Revenue)" value={sum(revW.data)} icon={Wallet} />
        <StatCard title="Penjualan Bulanan (Revenue)" value={sum(revM.data)} icon={Wallet} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard title="Keuntungan Harian (Profit)" value={sum(prD.data)} icon={TrendingUp} />
        <StatCard title="Keuntungan Mingguan (Profit)" value={sum(prW.data)} icon={TrendingUp} />
        <StatCard title="Keuntungan Bulanan (Profit)" value={sum(prM.data)} icon={TrendingUp} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <ChartBlock title="Revenue Harian" data={revD.data} />
        <ChartBlock title="Revenue Mingguan" data={revW.data} />
        <ChartBlock title="Revenue Bulanan" data={revM.data} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        <ChartBlock title="Profit Harian" data={prD.data} />
        <ChartBlock title="Profit Mingguan" data={prW.data} />
        <ChartBlock title="Profit Bulanan" data={prM.data} />
      </div>
    </AppLayout>
  )
}
