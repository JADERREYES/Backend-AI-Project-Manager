"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import useSWR from "swr"
import { useAuth } from "@/lib/auth-context"
import { cobradoresApi, clientesApi, type Cliente } from "@/lib/api"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeft, Search, User, Loader2 } from "lucide-react"

export function ClientesList() {
  const { cobrador } = useAuth()
  const router = useRouter()
  const [search, setSearch] = useState("")

  const { data: clientes, isLoading } = useSWR<Cliente[]>(
    cobrador ? `cobrador-${cobrador._id}-clientes` : null,
    () => cobradoresApi.getClientes(cobrador!._id)
  )

  const filtered = useMemo(() => {
    if (!clientes) return []
    if (!search.trim()) return clientes
    const q = search.toLowerCase()
    return clientes.filter(
      (c) =>
        c.nombre.toLowerCase().includes(q) ||
        c.cedula.toLowerCase().includes(q)
    )
  }, [clientes, search])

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
          <h1 className="text-lg font-bold text-foreground">Clientes</h1>
        </div>
        <div className="relative mt-3">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-10"
            placeholder="Buscar por nombre o cedula..."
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
            <User className="mb-2 h-10 w-10" />
            <p>No se encontraron clientes</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filtered.map((cliente) => (
              <Card
                key={cliente._id}
                className="cursor-pointer transition-shadow hover:shadow-md"
                onClick={() => router.push(`/clientes/${cliente._id}`)}
              >
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">
                      {cliente.nombre}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      CC: {cliente.cedula}
                    </p>
                  </div>
                  {cliente.tipo && (
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                      {cliente.tipo}
                    </span>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
