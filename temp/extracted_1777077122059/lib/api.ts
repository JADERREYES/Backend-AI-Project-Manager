const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"

export async function apiFetch<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  })

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: "Error de red" }))
    throw new Error(error.error || error.message || `Error ${res.status}`)
  }

  return res.json()
}

// ── Cobradores ──────────────────────────────────────────
export const cobradoresApi = {
  login: (usuario: string, contrasena: string) =>
    apiFetch<Cobrador>("/cobradores/login", {
      method: "POST",
      body: JSON.stringify({ usuario, contrasena }),
    }),
  getById: (id: string) => apiFetch<Cobrador>(`/cobradores/${id}`),
  getClientes: (id: string) =>
    apiFetch<Cliente[]>(`/cobradores/${id}/clientes`),
}

// ── Clientes ────────────────────────────────────────────
export const clientesApi = {
  getAll: () => apiFetch<Cliente[]>("/clientes"),
  getById: (id: string) => apiFetch<Cliente>(`/clientes/${id}`),
  getCreditos: (id: string) =>
    apiFetch<Credito[]>(`/clientes/${id}/creditos`),
}

// ── Creditos ────────────────────────────────────────────
export const creditosApi = {
  getAll: () => apiFetch<Credito[]>("/creditos"),
  getById: (id: string) => apiFetch<Credito>(`/creditos/${id}`),
  create: (data: CreditoCreate) =>
    apiFetch<Credito>("/creditos", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: string, data: Partial<Credito>) =>
    apiFetch<Credito>(`/creditos/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
}

// ── Types ───────────────────────────────────────────────
export interface Cobrador {
  _id: string
  nombre: string
  celular: string
  direccion: string
  cedula: string
  usuario: string
}

export interface Cliente {
  _id: string
  nombre: string
  cedula: string
  telefono?: string
  direccion?: string
  cobrador?: string
  tipo?: string
}

export interface Credito {
  _id: string
  cliente: string | Cliente
  cobrador?: string
  fechaInicio: string
  fechaPago: string
  montoPrestado: number
  montoPagar: number
  saldo: number
  cuota?: number
  frecuencia?: string
  estado?: string
  pagos?: Pago[]
}

export interface Pago {
  _id?: string
  monto: number
  fecha: string
}

export interface CreditoCreate {
  cliente: string
  cobrador?: string
  fechaInicio: string
  fechaPago: string
  montoPrestado: number
  montoPagar: number
  frecuencia?: string
}
