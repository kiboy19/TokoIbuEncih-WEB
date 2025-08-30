import AppLayout from "@/components/AppLayout"
import { useEffect, useMemo, useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { api } from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Barcode, Minus, Plus, Trash2, Printer } from "lucide-react"
import BarcodeScanner from "@/components/BarcodeScanner"
import { Label } from "@/components/ui/label"

type Product = { id:number; name:string; barcode?:string; cost_price:number; sell_price:number; stock:number }
export default function NewSale() {
  const [barcode, setBarcode] = useState("")
  const [nameQuery, setNameQuery] = useState("")
  const [nameResults, setNameResults] = useState<Product[]>([])
  const [nameLoading, setNameLoading] = useState(false)
  const [items, setItems] = useState<Array<{ product:Product, quantity:number }>>([])
  const [found, setFound] = useState<Product | null>(null)
  const [discount, setDiscount] = useState<number>(0)
  const [message, setMessage] = useState("")

  // Barcode search
  useEffect(()=> {
    const t = setTimeout(async ()=>{
      setMessage("")
      if (!barcode) { setFound(null); return }
      try {
        const { data } = await api.get("/products", { params: { q: barcode, perPage: 1 } })
        const p: Product | undefined = data?.data?.[0]
        setFound(p || null)
        if (!p) setMessage("Produk tidak ditemukan dari barcode")
      } catch { setMessage("Gagal mencari produk (barcode)") }
    }, 300)
    return () => clearTimeout(t)
  }, [barcode])

  // Name search
  useEffect(() => {
    const t = setTimeout(async () => {
      if (!nameQuery || nameQuery.trim().length < 2) { setNameResults([]); return }
      try {
        setNameLoading(true)
        const { data } = await api.get("/products", { params: { q: nameQuery.trim(), perPage: 10 } })
        setNameResults(data?.data || [])
      } catch { setNameResults([]) } finally { setNameLoading(false) }
    }, 300)
    return () => clearTimeout(t)
  }, [nameQuery])

  const add = (p?: Product) => {
    const product = p || found; if (!product) return
    setItems(prev => {
      const idx = prev.findIndex(x=>x.product.id===product.id)
      if (idx>=0) { const copy=[...prev]; copy[idx]={...copy[idx], quantity:copy[idx].quantity+1}; return copy }
      return [...prev, { product, quantity: 1 }]
    })
    setBarcode(""); setFound(null); setMessage("")
  }

  const subtotal = useMemo(()=> items.reduce((a,b)=>a + b.product.sell_price * b.quantity, 0), [items])
  const discountValue = useMemo(()=> {
    const d = Math.min(100, Math.max(0, Number(discount)||0))
    return Math.round((subtotal * (d/100)) * 100) / 100
  }, [subtotal, discount])
  const total = useMemo(()=> Math.max(0, subtotal - discountValue), [subtotal, discountValue])

  const create = useMutation({
    mutationFn: async () => {
      const payload = {
        items: items.map(i=>({ product_id: i.product.id, quantity: i.quantity })),
        discount_percent: Math.min(100, Math.max(0, Number(discount)||0)),
      }
      const { data } = await api.post("/sales", payload)
      return data
    }
  })

  const submit = async () => {
    if (!items.length) return
    try {
      const sale = await create.mutateAsync()
      const res = await api.get(`/sales/${sale.id}/invoice.pdf`, { responseType: "blob" })
      const blob = new Blob([res.data], { type: "application/pdf" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url; a.download = `${sale.invoice_number || "invoice"}.pdf`
      document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url)
      setItems([]); setDiscount(0); setMessage("Transaksi berhasil. Invoice diunduh.")
    } catch { setMessage("Gagal menyimpan / mencetak invoice. Coba lagi.") }
  }

  return (
    <AppLayout title="Transaksi Baru">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base flex items-center gap-2"><Barcode className="h-4 w-4"/> Scan / Masukkan Barcode</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Input value={barcode} onChange={e=>setBarcode(e.target.value)} placeholder="Contoh: 8999999..." />
              {message && <div className="text-sm text-muted-foreground">{message}</div>}
              {found && (
                <div className="flex items-center justify-between rounded-md border p-3">
                  <div>
                    <div className="font-medium">{found.name}</div>
                    <div className="text-sm text-muted-foreground">Rp {Number(found.sell_price).toLocaleString()}</div>
                  </div>
                  <Button onClick={()=>add()}>Tambahkan</Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base flex items-center gap-2"><Search className="h-4 w-4"/> Cari Produk (Nama / SKU)</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Input value={nameQuery} onChange={(e)=>setNameQuery(e.target.value)} placeholder="Ketik minimal 2 huruf nama produk"/>
              <div className="max-h-72 overflow-auto rounded-md border">
                {nameLoading && <div className="p-3 text-sm text-muted-foreground">Mencari...</div>}
                {!nameLoading && nameResults.length === 0 && nameQuery.trim().length >= 2 && (
                  <div className="p-3 text-sm text-muted-foreground">Tidak ada produk.</div>
                )}
                {nameResults.map((p)=>(
                  <div key={p.id} className="flex items-center justify-between p-2 border-b last:border-b-0">
                    <div>
                      <div className="font-medium">{p.name}</div>
                      <div className="text-xs text-muted-foreground">Rp {Number(p.sell_price).toLocaleString()} • Stok {p.stock}{p.barcode?` • ${p.barcode}`:""}</div>
                    </div>
                    <Button size="sm" onClick={()=>add(p)}>Tambah</Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <BarcodeScanner onDetected={(code)=>setBarcode(code)} />
        </div>

        <Card>
          <CardHeader><CardTitle className="text-base">Keranjang</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produk</TableHead>
                    <TableHead className="text-right">Harga</TableHead>
                    <TableHead className="text-center">Qty</TableHead>
                    <TableHead className="text-right">Subtotal</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((it, idx)=>(
                    <TableRow key={idx}>
                      <TableCell className="font-medium">{it.product.name}</TableCell>
                      <TableCell className="text-right">Rp {Number(it.product.sell_price).toLocaleString()}</TableCell>
                      <TableCell className="text-center">
                        <div className="inline-flex items-center gap-1">
                          <Button size="icon" variant="outline" onClick={()=>setItems(prev=>{ const c=[...prev]; c[idx]={...c[idx], quantity:Math.max(1, c[idx].quantity-1)}; return c })}><Minus className="h-4 w-4"/></Button>
                          <span className="w-8 text-center">{it.quantity}</span>
                          <Button size="icon" variant="outline" onClick={()=>setItems(prev=>{ const c=[...prev]; c[idx]={...c[idx], quantity:c[idx].quantity+1}; return c })}><Plus className="h-4 w-4"/></Button>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">Rp {(it.product.sell_price * it.quantity).toLocaleString()}</TableCell>
                      <TableCell className="text-right">
                        <Button size="icon" variant="destructive" onClick={()=>setItems(prev=>prev.filter((_,i)=>i!==idx))}><Trash2 className="h-4 w-4" /></Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {!items.length && <TableRow><TableCell colSpan={5} className="text-center text-sm text-muted-foreground">Belum ada item.</TableCell></TableRow>}
                </TableBody>
              </Table>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Diskon (%)</Label>
                <Input type="number" min={0} max={100} step={0.01} value={discount} onChange={e=>setDiscount(Number(e.target.value))}/>
              </div>
              <div>
                <Label className="text-xs">Nilai Diskon (Rp)</Label>
                <Input disabled value={discountValue.toLocaleString()} />
              </div>
            </div>

            <div className="space-y-1 text-right">
              <div className="text-sm">Subtotal: <b>Rp {subtotal.toLocaleString()}</b></div>
              <div className="text-sm">Diskon: <b>Rp {discountValue.toLocaleString()}</b></div>
              <div className="text-xl font-bold">Total: Rp {total.toLocaleString()}</div>
            </div>

            <div className="flex justify-end">
              <Button disabled={!items.length || create.isPending} onClick={submit}>
                <Printer className="mr-2 h-4 w-4" />
                {create.isPending ? "Menyimpan..." : "Bayar & Cetak Invoice"}
              </Button>
            </div>

            {message && <div className="text-sm text-muted-foreground">{message}</div>}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  )
}
