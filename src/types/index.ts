// Tipos para el Sistema de Gestión de Servicio Técnico

// Estados de órdenes de servicio
export type EstadoOrden = 'PENDIENTE' | 'EN_PROCESO' | 'ESPERANDO_REPUESTOS' | 'COMPLETADO' | 'ENTREGADO' | 'CANCELADO'

// Prioridades de órdenes
export type PrioridadOrden = 'BAJA' | 'MEDIA' | 'ALTA' | 'URGENTE'

// Tipos de costos
export type TipoCosto = 'MATERIAL' | 'MANO_OBRA' | 'REPUESTO' | 'OTROS'

// Estados de facturas
export type EstadoFactura = 'PENDIENTE' | 'PAGADA' | 'VENCIDA' | 'ANULADA'

// Interfaces principales
export interface Cliente {
  id: string
  nombre: string
  apellido: string
  email: string | null
  telefono: string | null
  direccion: string | null
  dniCuit: string | null
  notas: string | null
  createdAt: Date
  updatedAt: Date
  ordenes?: OrdenServicio[]
  facturas?: Factura[]
}

export interface ClienteFormData {
  nombre: string
  apellido: string
  email?: string
  telefono?: string
  direccion?: string
  dniCuit?: string
  notas?: string
}

export interface Equipo {
  tipo: string
  marca: string
  modelo: string
  serial: string
}

export interface OrdenServicio {
  id: string
  numeroOrden: string
  clienteId: string
  equipoTipo: string | null
  equipoMarca: string | null
  equipoModelo: string | null
  equipoSerial: string | null
  problemaReportado: string | null
  diagnostico: string | null
  solucion: string | null
  estado: EstadoOrden
  prioridad: PrioridadOrden
  fechaIngreso: Date
  fechaEstimada: Date | null
  fechaEntrega: Date | null
  tecnicoAsignado: string | null
  notas: string | null
  totalCostos: number
  totalFacturado: number
  createdAt: Date
  updatedAt: Date
  cliente?: Cliente
  costos?: CostoOrden[]
  facturas?: Factura[]
  historialEstados?: HistorialEstado[]
}

export interface OrdenServicioFormData {
  clienteId: string
  equipoTipo?: string
  equipoMarca?: string
  equipoModelo?: string
  equipoSerial?: string
  problemaReportado?: string
  diagnostico?: string
  solucion?: string
  estado?: EstadoOrden
  prioridad?: PrioridadOrden
  fechaEstimada?: Date
  tecnicoAsignado?: string
  notas?: string
}

export interface CostoOrden {
  id: string
  ordenId: string
  concepto: string
  tipo: TipoCosto
  cantidad: number
  precioUnitario: number
  subtotal: number
  notas: string | null
  createdAt: Date
  orden?: OrdenServicio
}

export interface CostoOrdenFormData {
  concepto: string
  tipo: TipoCosto
  cantidad: number
  precioUnitario: number
  notas?: string
}

export interface Factura {
  id: string
  numero: string
  ordenId: string | null
  clienteId: string
  fecha: Date
  fechaVencimiento: Date | null
  subtotal: number
  iva: number
  total: number
  estado: EstadoFactura
  metodoPago: string | null
  notas: string | null
  createdAt: Date
  updatedAt: Date
  cliente?: Cliente
  orden?: OrdenServicio
}

export interface FacturaFormData {
  ordenId?: string
  clienteId: string
  fechaVencimiento?: Date
  subtotal: number
  iva: number
  total: number
  metodoPago?: string
  notas?: string
}

export interface Inventario {
  id: string
  codigo: string
  nombre: string
  descripcion: string | null
  categoria: string | null
  cantidad: number
  precioCompra: number
  precioVenta: number
  stockMinimo: number
  ubicacion: string | null
  createdAt: Date
  updatedAt: Date
}

export interface InventarioFormData {
  codigo: string
  nombre: string
  descripcion?: string
  categoria?: string
  cantidad: number
  precioCompra: number
  precioVenta: number
  stockMinimo: number
  ubicacion?: string
}

// Tipos para Servicios
export type CategoriaServicio = 'DIAGNOSTICO' | 'REPARACION' | 'INSTALACION' | 'MANTENIMIENTO' | 'CONFIGURACION' | 'OTROS'

export interface Servicio {
  id: string
  codigo: string
  nombre: string
  descripcion: string | null
  categoria: string | null
  precio: number
  tiempoEstimado: number | null
  activo: boolean
  notas: string | null
  createdAt: Date
  updatedAt: Date
}

export interface ServicioFormData {
  codigo: string
  nombre: string
  descripcion?: string
  categoria?: string
  precio: number
  tiempoEstimado?: number
  activo?: boolean
  notas?: string
}

export interface HistorialEstado {
  id: string
  ordenId: string
  estadoAnterior: string | null
  estadoNuevo: string
  fecha: Date
  notas: string | null
  orden?: OrdenServicio
}

export interface Configuracion {
  id: string
  clave: string
  valor: string
  descripcion: string | null
  createdAt: Date
  updatedAt: Date
}

// Tipos para estadísticas del dashboard
export interface DashboardStats {
  ordenesActivas: number
  ordenesCompletadas: number
  ordenesPendientes: number
  ordenesUrgentes: number
  ingresosMes: number
  gastosMes: number
  facturasPendientes: number
  clientesTotal: number
}

export interface OrdenesPorEstado {
  estado: string
  cantidad: number
}

export interface IngresosVsGastos {
  mes: string
  ingresos: number
  gastos: number
}

// Tipos para respuestas de API
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// Tipo para tabla de datos
export interface TableColumn<T> {
  key: keyof T | string
  label: string
  sortable?: boolean
  render?: (item: T) => React.ReactNode
}

// Constantes de estado
export const ESTADOS_ORDEN: { value: EstadoOrden; label: string; color: string }[] = [
  { value: 'PENDIENTE', label: 'Pendiente', color: 'bg-yellow-500' },
  { value: 'EN_PROCESO', label: 'En Proceso', color: 'bg-blue-500' },
  { value: 'ESPERANDO_REPUESTOS', label: 'Esperando Repuestos', color: 'bg-orange-500' },
  { value: 'COMPLETADO', label: 'Completado', color: 'bg-green-500' },
  { value: 'ENTREGADO', label: 'Entregado', color: 'bg-emerald-600' },
  { value: 'CANCELADO', label: 'Cancelado', color: 'bg-red-500' },
]

export const PRIORIDADES_ORDEN: { value: PrioridadOrden; label: string; color: string }[] = [
  { value: 'BAJA', label: 'Baja', color: 'bg-gray-400' },
  { value: 'MEDIA', label: 'Media', color: 'bg-blue-400' },
  { value: 'ALTA', label: 'Alta', color: 'bg-orange-400' },
  { value: 'URGENTE', label: 'Urgente', color: 'bg-red-400' },
]

export const TIPOS_COSTO: { value: TipoCosto; label: string }[] = [
  { value: 'MATERIAL', label: 'Material' },
  { value: 'MANO_OBRA', label: 'Mano de Obra' },
  { value: 'REPUESTO', label: 'Repuesto' },
  { value: 'OTROS', label: 'Otros' },
]

export const ESTADOS_FACTURA: { value: EstadoFactura; label: string; color: string }[] = [
  { value: 'PENDIENTE', label: 'Pendiente', color: 'bg-yellow-500' },
  { value: 'PAGADA', label: 'Pagada', color: 'bg-green-500' },
  { value: 'VENCIDA', label: 'Vencida', color: 'bg-red-500' },
  { value: 'ANULADA', label: 'Anulada', color: 'bg-gray-500' },
]

export const METODOS_PAGO: { value: string; label: string }[] = [
  { value: 'EFECTIVO', label: 'Efectivo' },
  { value: 'TRANSFERENCIA', label: 'Transferencia' },
  { value: 'TARJETA_DEBITO', label: 'Tarjeta de Débito' },
  { value: 'TARJETA_CREDITO', label: 'Tarjeta de Crédito' },
  { value: 'CHEQUE', label: 'Cheque' },
]

export const CATEGORIAS_SERVICIO: { value: string; label: string }[] = [
  { value: 'DIAGNOSTICO', label: 'Diagnóstico' },
  { value: 'REPARACION', label: 'Reparación' },
  { value: 'INSTALACION', label: 'Instalación' },
  { value: 'MANTENIMIENTO', label: 'Mantenimiento' },
  { value: 'CONFIGURACION', label: 'Configuración' },
  { value: 'OTROS', label: 'Otros' },
]

// Funciones helper
export function getEstadoOrdenLabel(estado: EstadoOrden): string {
  return ESTADOS_ORDEN.find(e => e.value === estado)?.label || estado
}

export function getEstadoOrdenColor(estado: EstadoOrden): string {
  return ESTADOS_ORDEN.find(e => e.value === estado)?.color || 'bg-gray-500'
}

export function getPrioridadLabel(prioridad: PrioridadOrden): string {
  return PRIORIDADES_ORDEN.find(p => p.value === prioridad)?.label || prioridad
}

export function getPrioridadColor(prioridad: PrioridadOrden): string {
  return PRIORIDADES_ORDEN.find(p => p.value === prioridad)?.color || 'bg-gray-400'
}

export function getTipoCostoLabel(tipo: TipoCosto): string {
  return TIPOS_COSTO.find(t => t.value === tipo)?.label || tipo
}

export function getEstadoFacturaLabel(estado: EstadoFactura): string {
  return ESTADOS_FACTURA.find(e => e.value === estado)?.label || estado
}

export function getEstadoFacturaColor(estado: EstadoFactura): string {
  return ESTADOS_FACTURA.find(e => e.value === estado)?.color || 'bg-gray-500'
}
