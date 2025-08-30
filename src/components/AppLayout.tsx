import { Menu, LayoutDashboard, Package, ReceiptText, PlusSquare, LogOut } from "lucide-react"
import { Link, NavLink, useNavigate } from "react-router-dom"
import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Separator } from "@/components/ui/separator"
import { useAuth } from "@/store/auth"
import { api } from "@/lib/api"
import ThemeToggle from "@/components/ThemeToggle"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function NavItem({ to, icon: Icon, label }: { to: string; icon: any; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${
          isActive ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-secondary"
        }`
      }
    >
      <Icon className="h-4 w-4" />
      {label}
    </NavLink>
  )
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { clear } = useAuth()
  const nav = useNavigate()
  const logout = async () => {
    try { await api.post("/logout") } catch { /* empty */ }
    clear(); nav("/login"); onNavigate?.()
  }
  return (
    <div className="flex h-full flex-col">
      <div className="px-4 py-4">
        <Link to="/dashboard" className="font-semibold text-lg" onClick={onNavigate}>Toko Ibu Encih</Link>
      </div>
      <Separator />
      <div className="flex-1 space-y-1 p-3">
        <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" />
        <NavItem to="/sales" icon={ReceiptText} label="Daftar Transaksi" />
        <NavItem to="/products" icon={Package} label="Produk" />
        <NavItem to="/sales/new" icon={PlusSquare} label="Transaksi Baru" />
      </div>
      <Separator />
      <div className="space-y-2 p-3">
        {/* Toggle Dark Mode di sidebar */}
        <ThemeToggle fullWidth />
        <Button variant="destructive" className="w-full" onClick={logout}>
          <LogOut className="mr-2 h-4 w-4" /> Logout
        </Button>
      </div>
    </div>
  )
}

export default function AppLayout({ children, title }: { children: ReactNode; title?: string }) {
  const { clear } = useAuth()
  const nav = useNavigate()
  const logout = async () => {
    try { await api.post("/logout") } catch { /* empty */ }
    clear(); nav("/login")
  }

  return (
    <div className="grid min-h-dvh w-full grid-cols-1 md:grid-cols-[260px_1fr]">
      {/* Sidebar desktop */}
      <aside className="hidden border-r bg-sidebar md:block">
        <Sidebar />
      </aside>

      {/* Main */}
      <div className="flex min-h-dvh flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b bg-background px-3 md:px-6">
          <div className="flex items-center gap-2">
            <div className="md:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <Button size="icon" variant="outline"><Menu className="h-5 w-5" /></Button>
                </SheetTrigger>
                <SheetContent side="left" className="p-0">
                  <Sidebar onNavigate={() => {}} />
                </SheetContent>
              </Sheet>
            </div>
            <div className="font-semibold">{title || "Toko Ibu Encih"}</div>
          </div>
          {/* Toolbar mobile: Theme toggle + Logout */}
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <Button variant="destructive" size="sm" onClick={logout}><LogOut className="mr-2 h-4 w-4" /> Logout</Button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
