import { Routes, Route, Navigate } from "react-router-dom"
import Landing from "@/pages/Landing"
import Login from "@/pages/Login"
import Dashboard from "@/pages/Dashboard"
import Products from "@/pages/Products"
import NewSale from "@/pages/NewSale"
import SalesList from "@/pages/SalesList"
import { useAuth } from "@/store/auth"
import type { JSX } from "react"

function Private({ children }: { children: JSX.Element }) {
  const { token } = useAuth()
  return token ? children : <Navigate to="/login" replace />
}
function GuestOnly({ children }: { children: JSX.Element }) {
  const { token } = useAuth()
  return token ? <Navigate to="/dashboard" replace /> : children
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
      <Route path="/dashboard" element={<Private><Dashboard /></Private>} />
      <Route path="/products" element={<Private><Products /></Private>} />
      <Route path="/sales" element={<Private><SalesList /></Private>} />
      <Route path="/sales/new" element={<Private><NewSale /></Private>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
