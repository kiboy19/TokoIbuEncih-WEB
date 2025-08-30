import AppLayout from "@/components/AppLayout"
import { useState } from "react"
import { useQuery, keepPreviousData } from "@tanstack/react-query"
import { api } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { FileDown } from "lucide-react"

type SaleRow = {
  id: number
  invoice_number: string
  total: number
  profit: number
  created_at: string
  items_count: number
  user?: { id:number, name:string }
}
type PageResp = {
  data: SaleRow[]; current_page: number; per_page: number; total: number; from: number|null; to: number|null;
}

export default function SalesList() {
  const [q, setQ] = useState("")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [perPage, setPerPage] = useState(10)
  const [page, setPage] = useState(1)

  const query = useQuery<PageResp>({
    queryKey: ["sales", { q, dateFrom, dateTo, perPage, page }],
    queryFn: async () => {
      const { data } = await api.get<PageResp>("/sales", { params: { q, date_from: dateFrom, date_to: dateTo, perPage, page } })
      return data
    },
    placeholderData: keepPreviousData,
  })

  const rows = query.data?.data || []
  const total = query.data?.total || 0
  const from  = query.data?.from  || 0
  const to    = query.data?.to    || 0
  const current = query.data?.current_page || 1
  const canPrev = current > 1
  const canNext = to < total

  const onDownload = async (id: number, invoice: string) => {
    const res = await api.get(`/sales/${id}/invoice.pdf`, { responseType: "blob" })
    const blob = new Blob([res.data], { type: "application/pdf" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url; a.download = `${invoice || "invoice"}.pdf`; document.body.appendChild(a); a.click(); a.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <AppLayout title="Daftar Transaksi">
      <Card className="mb-4">
        <CardContent className="grid gap-3 p-4 md:grid-cols-6">
          <div className="md:col-span-2">
            <Label className="text-xs">Pencarian (Invoice / Nama Produk)</Label>
            <Input value={q} onChange={(e)=>{ setQ(e.target.value); setPage(1) }} placeholder="INV atau Nama Produk"/>
          </div>
          <div>
            <Label className="text-xs">Dari Tanggal</Label>
            <Input type="date" value={dateFrom} onChange={(e)=>{ setDateFrom(e.target.value); setPage(1) }} />
          </div>
          <div>
            <Label className="text-xs">Sampai Tanggal</Label>
            <Input type="date" value={dateTo} onChange={(e)=>{ setDateTo(e.target.value); setPage(1) }} />
          </div>
          <div>
            <Label className="text-xs">Per Halaman</Label>
            <Input type="number" min={5} max={100} value={perPage} onChange={(e)=>{ setPerPage(Number(e.target.value) || 10); setPage(1) }} />
          </div>
          <div className="flex items-end">
            <Button className="w-full" onClick={()=>query.refetch()}>Terapkan</Button>
          </div>
        </CardContent>
      </Card>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tanggal & Waktu (WIB)</TableHead>
              <TableHead>Invoice</TableHead>
              <TableHead>Kasir</TableHead>
              <TableHead className="text-right">Items</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="text-right">Profit</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((s: SaleRow) => (
              <TableRow key={s.id}>
                <TableCell>{new Date(s.created_at).toLocaleString("id-ID", { timeZone: "Asia/Jakarta", hour12: false })}</TableCell>
                <TableCell>{s.invoice_number}</TableCell>
                <TableCell>{s.user?.name || "-"}</TableCell>
                <TableCell className="text-right">{s.items_count}</TableCell>
                <TableCell className="text-right">Rp {Number(s.total).toLocaleString()}</TableCell>
                <TableCell className="text-right">Rp {Number(s.profit).toLocaleString()}</TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm" onClick={()=>onDownload(s.id, s.invoice_number)}>
                    <FileDown className="mr-2 h-4 w-4"/> Unduh
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {!rows.length && (
              <TableRow><TableCell colSpan={7} className="text-center text-sm text-muted-foreground">Tidak ada transaksi</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="mt-3 flex flex-col items-center justify-between gap-2 sm:flex-row">
        <div className="text-sm text-muted-foreground">
          Menampilkan <b>{from || 0}</b>–<b>{to || 0}</b> dari <b>{total}</b> transaksi
        </div>
        <div className="flex gap-2">
          <Button variant="outline" disabled={!canPrev} onClick={()=>setPage(p=>Math.max(1, p-1))}>Sebelumnya</Button>
          <Button variant="outline" disabled={!canNext} onClick={()=>setPage(p=>p+1)}>Berikutnya</Button>
        </div>
      </div>
    </AppLayout>
  )
}
