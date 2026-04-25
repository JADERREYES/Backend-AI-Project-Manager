"use client"

import { useState, useEffect } from "react"
import { creditosApi } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Loader2 } from "lucide-react"

interface CreditoModalProps {
  open: boolean
  onClose: () => void
  clienteId: string
  cobradorId?: string
  onCreated: () => void
}

export function CreditoModal({
  open,
  onClose,
  clienteId,
  cobradorId,
  onCreated,
}: CreditoModalProps) {
  const [fechaInicio, setFechaInicio] = useState("")
  const [fechaPago, setFechaPago] = useState("")
  const [montoPrestado, setMontoPrestado] = useState("")
  const [montoPagar, setMontoPagar] = useState("")
  const [frecuencia, setFrecuencia] = useState("diario")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Auto-calculate montoPagar (20% interest by default)
  useEffect(() => {
    if (montoPrestado) {
      const prestado = Number(montoPrestado)
      if (!isNaN(prestado) && prestado > 0) {
        setMontoPagar(String(Math.round(prestado * 1.2)))
      }
    } else {
      setMontoPagar("")
    }
  }, [montoPrestado])

  // Auto-set fecha inicio to today
  useEffect(() => {
    if (open && !fechaInicio) {
      const today = new Date().toISOString().split("T")[0]
      setFechaInicio(today)
    }
  }, [open, fechaInicio])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      await creditosApi.create({
        cliente: clienteId,
        cobrador: cobradorId,
        fechaInicio,
        fechaPago,
        montoPrestado: Number(montoPrestado),
        montoPagar: Number(montoPagar),
        frecuencia,
      })
      onCreated()
      resetForm()
      onClose()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al crear el credito"
      )
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFechaInicio("")
    setFechaPago("")
    setMontoPrestado("")
    setMontoPagar("")
    setFrecuencia("diario")
    setError("")
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nuevo Credito</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="fechaInicio">Fecha Origen</Label>
            <Input
              id="fechaInicio"
              type="date"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="fechaPago">Fecha Pago</Label>
            <Input
              id="fechaPago"
              type="date"
              value={fechaPago}
              onChange={(e) => setFechaPago(e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="montoPrestado">Monto Prestado</Label>
            <Input
              id="montoPrestado"
              type="number"
              placeholder="0"
              value={montoPrestado}
              onChange={(e) => setMontoPrestado(e.target.value)}
              required
              min="1"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="montoPagar">
              Monto a Pagar{" "}
              <span className="text-xs text-muted-foreground">
                (auto: +20%)
              </span>
            </Label>
            <Input
              id="montoPagar"
              type="number"
              placeholder="0"
              value={montoPagar}
              onChange={(e) => setMontoPagar(e.target.value)}
              required
              min="1"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="frecuencia">Frecuencia</Label>
            <Select value={frecuencia} onValueChange={setFrecuencia}>
              <SelectTrigger id="frecuencia">
                <SelectValue placeholder="Seleccionar frecuencia" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="diario">Diario</SelectItem>
                <SelectItem value="semanal">Semanal</SelectItem>
                <SelectItem value="quincenal">Quincenal</SelectItem>
                <SelectItem value="mensual">Mensual</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}

          <DialogFooter className="flex flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                resetForm()
                onClose()
              }}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creando...
                </>
              ) : (
                "Hacer Credito"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
