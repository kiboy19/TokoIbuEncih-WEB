import AppLayout from "@/components/AppLayout"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { api } from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PackagePlus, Save, X, Pencil, Trash, Barcode, Scan, Pause, Play } from "lucide-react"
import BarcodeScanner from "@/components/BarcodeScanner"

type Product = { id:number; sku:string; name:string; barcode?:string; cost_price:number; sell_price:number; stock:number }

export default function Products() {
  const qc = useQueryClient()
  const [q, setQ] = useState("")
  const [form, setForm] = useState<Partial<Product>>({ sku:"", name:"", barcode:"", cost_price:0, sell_price:0, stock:0 })
  const [delError, setDelError] = useState("")
  const [scanOn, setScanOn] = useState(false)

  const products = useQuery({
    queryKey: ["products", q],
    queryFn: async () => (await api.get("/products", { params: { q, perPage: 50 } })).data
  })

  const create = useMutation({
    mutationFn: async (f: Partial<Product>) => {
      const payload = { sku:f.sku, name:f.name, barcode:f.barcode || null, cost_price:Number(f.cost_price||0), sell_price:Number(f.sell_price||0), stock:Number(f.stock||0) }
      return (await api.post("/products", payload)).data
    },
    onSuccess:()=> qc.invalidateQueries({ queryKey: ["products"] })
  })

  const update = useMutation({
    mutationFn: async (f: Partial<Product>) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const payload:any = {}
      if (f.sku !== undefined) payload.sku = f.sku
      if (f.name !== undefined) payload.name = f.name
      if (f.barcode !== undefined) payload.barcode = f.barcode
      if (f.cost_price !== undefined) payload.cost_price = Number(f.cost_price)
      if (f.sell_price !== undefined) payload.sell_price = Number(f.sell_price)
      if (f.stock !== undefined) payload.stock = Number(f.stock)
      return (await api.put(`/products/${f.id}`, payload)).data
    },
    onSuccess:()=> qc.invalidateQueries({ queryKey: ["products"] })
  })

  const remove = useMutation({
    mutationFn: async (id:number) => (await api.delete(`/products/${id}`)).data,
    onSuccess:()=> { setDelError(""); qc.invalidateQueries({ queryKey: ["products"] }) },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError:(e:any)=> setDelError(e?.response?.data?.message || "Gagal menghapus.")
  })

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form?.id) await update.mutateAsync(form)
    else await create.mutateAsync(form)
    setForm({ sku:"", name:"", barcode:"", cost_price:0, sell_price:0, stock:0 })
  }

  // Saat scanner mendeteksi barcode → isi kolom Barcode & matikan scanner
  const onBarcode = (code: string) => {
    setForm((f)=>({ ...f, barcode: code }))
    setScanOn(false)
    // opsional: fokuskan ke SKU/Nama agar user lanjut isi
    const next = document.getElementById("sku-input") as HTMLInputElement | null
    next?.focus()
  }

  return (
    <AppLayout title="Produk">
      <div className="mb-4 flex gap-2">
        <Input placeholder="Cari nama/SKU/Barcode" value={q} onChange={(e)=>setQ(e.target.value)} />
        <Button variant="secondary" onClick={()=>products.refetch()}>Cari</Button>
      </div>

      {delError && <div className="mb-3 rounded border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">{delError}</div>}

      {/* Grid: Kiri form, kanan scanner (stack di mobile) */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* FORM */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <PackagePlus className="h-4 w-4" /> Tambah / Ubah Produk
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-3">
              <div className="hidden md:grid grid-cols-12 gap-3 text-xs text-muted-foreground mb-1">
                <div className="col-span-2">SKU</div>
                <div className="col-span-3">Nama Produk</div>
                <div className="col-span-2">Barcode</div>
                <div className="col-span-2 text-right">Harga Modal (Rp)</div>
                <div className="col-span-2 text-right">Harga Jual (Rp)</div>
                <div className="col-span-1 text-right">Stok</div>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                <Input id="sku-input" placeholder="SKU" value={form.sku||""} onChange={e=>setForm({...form, sku:e.target.value})} className="md:col-span-2" required />
                <Input placeholder="Nama Produk" value={form.name||""} onChange={e=>setForm({...form, name:e.target.value})} className="md:col-span-3" required />
                <div className="md:col-span-2 flex items-center gap-2">
                  <Input placeholder="Barcode" value={form.barcode||""} onChange={e=>setForm({...form, barcode:e.target.value})} />
                  <Button type="button" variant="outline" title="Scan barcode" onClick={()=>setScanOn((s)=>!s)}>
                    {scanOn ? <Pause className="h-4 w-4"/> : <Scan className="h-4 w-4" />}
                  </Button>
                </div>
                <Input type="number" step="0.01" placeholder="0" value={form.cost_price||0} onChange={e=>setForm({...form, cost_price:parseFloat(e.target.value||"0")})} className="md:col-span-2 text-right" required />
                <Input type="number" step="0.01" placeholder="0" value={form.sell_price||0} onChange={e=>setForm({...form, sell_price:parseFloat(e.target.value||"0")})} className="md:col-span-2 text-right" required />
                <Input type="number" placeholder="0" value={form.stock||0} onChange={e=>setForm({...form, stock:parseInt(e.target.value||"0")})} className="md:col-span-1 text-right" required />
              </div>
              <div className="mt-2 flex gap-2">
                <Button type="submit"><Save className="mr-2 h-4 w-4" /> {form?.id ? "Update" : "Tambah"}</Button>
                {form?.id && (
                  <Button type="button" variant="outline" onClick={()=>setForm({ sku:"", name:"", barcode:"", cost_price:0, sell_price:0, stock:0 })}>
                    <X className="mr-2 h-4 w-4" /> Batal
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        {/* SCANNER */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Barcode className="h-4 w-4" /> Scan Barcode (Isi otomatis kolom Barcode)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <BarcodeScanner active={scanOn} onDetected={onBarcode} />
            <div className="flex items-center justify-between">
              <div className="text-xs text-muted-foreground">
                * Kamera hanya bekerja pada HTTPS / localhost. Klik tombol untuk {scanOn ? "pause" : "mulai"} scan.
              </div>
              <Button variant={scanOn ? "secondary" : "default"} onClick={()=>setScanOn((s)=>!s)}>
                {scanOn ? <><Pause className="mr-2 h-4 w-4" /> Pause</> : <><Play className="mr-2 h-4 w-4" /> Mulai Scan</>}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* TABEL LIST PRODUK */}
      <div className="mt-6 rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>SKU</TableHead>
              <TableHead>Nama</TableHead>
              <TableHead>Barcode</TableHead>
              <TableHead className="text-right">Harga Modal</TableHead>
              <TableHead className="text-right">Harga Jual</TableHead>
              <TableHead className="text-right">Stok</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.data?.data?.map((p: Product)=>(
              <TableRow key={p.id}>
                <TableCell>{p.sku}</TableCell>
                <TableCell>{p.name}</TableCell>
                <TableCell>{p.barcode || "-"}</TableCell>
                <TableCell className="text-right">{Number(p.cost_price).toLocaleString()}</TableCell>
                <TableCell className="text-right">{Number(p.sell_price).toLocaleString()}</TableCell>
                <TableCell className="text-right">{p.stock}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button size="sm" variant="outline" onClick={()=>setForm(p)}><Pencil className="mr-2 h-4 w-4" /> Edit</Button>
                    <Button size="sm" variant="destructive" onClick={()=>remove.mutate(p.id)}><Trash className="mr-2 h-4 w-4" /> Hapus</Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {!products.data?.data?.length && (
              <TableRow><TableCell colSpan={7} className="text-center text-sm text-muted-foreground">Tidak ada data</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </AppLayout>
  )
}
