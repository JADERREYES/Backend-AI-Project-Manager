"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import useSWR from "swr"
import { creditosApi, type Credito, type Cliente } from "@/lib/api"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Search, CreditCard, Loader2 } from "lucide-react"

export function CreditosList() {
  const router = useRouter()
  const [search, setSearch] = useState("")

  const { data: creditos, isLoading } = useSWR<Credito[]>(
    "all-creditos",
    () => creditosApi.getAll()
  )

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(amount)

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString("es-CO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
  }

  const getClienteName = (cliente: string | Cliente) => {
    if (typeof cliente === "string") return cliente
    return cliente.nombre || "Sin nombre"
  }

  const filtered = useMemo(() => {
    if (!creditos) return []
    if (!search.trim()) return creditos
    const q = search.toLowerCase()
    return creditos.filter((c) => {
      const name = getClienteName(c.cliente)
      return (
        name.toLowerCase().includes(q) ||
        String(c.montoPrestado).includes(q)
      )
    })
  }, [creditos, search])

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-card px-4 py-3">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/menu")}
            aria-label="Volver"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-bold text-foreground">Creditos</h1>
        </div>
        <div className="relative mt-3">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-10"
            placeholder="Buscar creditos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </header>

      {/* List */}
      <main className="flex-1 p-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center py-12 text-muted-foreground">
            <CreditCard className="mb-2 h-10 w-10" />
            <p>No se encontraron creditos</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filtered.map((credito) => (
              <Card
                key={credito._id}
                className="cursor-pointer transition-shadow hover:shadow-md"
                onClick={() => router.push(`/creditos/${credito._id}`)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/10">
                        <CreditCard className="h-5 w-5 text-accent" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">
                          {getClienteName(credito.cliente)}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(credito.fechaInicio)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-foreground">
                        {formatCurrency(credito.montoPrestado)}
                      </p>
                      <Badge
                        variant={
                          credito.estado === "pagado"
                            ? "default"
                            : "secondary"
                        }
                        className={
                          credito.estado === "pagado"
                            ? "bg-success text-success-foreground"
                            : ""
                        }
                      >
                        {credito.estado || "activo"}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
