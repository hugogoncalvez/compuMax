'use client'

import { useEffect, useState, useCallback } from 'react'
import {
  Plus,
  Search,
  Edit,
  Trash2,
  FileText,
  MoreHorizontal,
  Eye,
  DollarSign,
  Calendar,
  CheckCircle,
  Clock,
  AlertCircle,
  XCircle,
  CreditCard,
  Printer,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { useToast } from '@/hooks/use-toast'
import { type Factura, type Cliente, type OrdenServicio, ESTADOS_FACTURA, METODOS_PAGO, getEstadoFacturaLabel } from '@/types'

interface FacturaWithRelations extends Factura {
  cliente: {
    id: string
    nombre: string
    apellido: string
    email: string | null
  }
  orden?: {
    id: string
    numeroOrden: string
  } | null
}

export default function FacturacionPage() {
  const [facturas, setFacturas] = useState<FacturaWithRelations[]>([])
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [ordenes, setOrdenes] = useState<OrdenServicio[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filtroEstado, setFiltroEstado] = useState<string>('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const { toast } = useToast()

  // Dialog states
  const [showForm, setShowForm] = useState(false)
  const [showDetail, setShowDetail] = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const [selectedFactura, setSelectedFactura] = useState<FacturaWithRelations | null>(null)
  const [isEditing, setIsEditing] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    ordenId: '',
    clienteId: '',
    fechaVencimiento: '',
    subtotal: 0,
    iva: 0,
    metodoPago: '',
    notas: '',
    estado: 'PENDIENTE',
  })
  const [saving, setSaving] = useState(false)

  const fetchFacturas = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (filtroEstado) params.append('estado', filtroEstado)
      params.append('page', page.toString())
      params.append('limit', '10')

      const response = await fetch(`/api/facturas?${params.toString()}`)
      const result = await response.json()

      if (result.success) {
        setFacturas(result.data)
        setTotalPages(result.pagination.totalPages)
        setTotal(result.pagination.total)
      }
    } catch (error) {
      console.error('Error:', error)
      toast({
        title: 'Error',
        description: 'Error al cargar facturas',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }, [search, filtroEstado, page, toast])

  const fetchClientes = async () => {
    try {
      const response = await fetch('/api/clientes?limit=100')
      const result = await response.json()
      if (result.success) {
        setClientes(result.data)
      }
    } catch (error) {
      console.error('Error fetching clientes:', error)
    }
  }

  const fetchOrdenes = async () => {
    try {
      const response = await fetch('/api/ordenes?limit=100')
      const result = await response.json()
      if (result.success) {
        setOrdenes(result.data)
      }
    } catch (error) {
      console.error('Error fetching ordenes:', error)
    }
  }

  useEffect(() => {
    fetchFacturas()
    fetchClientes()
    fetchOrdenes()
  }, [fetchFacturas])

  const handleOpenForm = async (factura?: FacturaWithRelations) => {
    await fetchClientes()
    await fetchOrdenes()
    if (factura) {
      setIsEditing(true)
      setSelectedFactura(factura)
      setFormData({
        ordenId: factura.ordenId || '',
        clienteId: factura.clienteId,
        fechaVencimiento: factura.fechaVencimiento 
          ? new Date(factura.fechaVencimiento).toISOString().split('T')[0] 
          : '',
        subtotal: factura.subtotal,
        iva: factura.iva,
        metodoPago: factura.metodoPago || '',
        notas: factura.notas || '',
        estado: factura.estado,
      })
    } else {
      setIsEditing(false)
      setSelectedFactura(null)
      setFormData({
        ordenId: '',
        clienteId: '',
        fechaVencimiento: '',
        subtotal: 0,
        iva: 0,
        metodoPago: '',
        notas: '',
        estado: 'PENDIENTE',
      })
    }
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const url = isEditing && selectedFactura 
        ? `/api/facturas/${selectedFactura.id}` 
        : '/api/facturas'
      
      const method = isEditing ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          ordenId: formData.ordenId || null,
          fechaVencimiento: formData.fechaVencimiento || null,
        }),
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: isEditing ? 'Factura actualizada' : 'Factura creada',
          description: result.message,
        })
        setShowForm(false)
        fetchFacturas()
      } else {
        toast({
          title: 'Error',
          description: result.error,
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Error:', error)
      toast({
        title: 'Error',
        description: 'Error de conexión',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedFactura) return

    try {
      const response = await fetch(`/api/facturas/${selectedFactura.id}`, {
        method: 'DELETE',
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: 'Factura eliminada',
          description: result.message,
        })
        setShowDelete(false)
        setSelectedFactura(null)
        fetchFacturas()
      } else {
        toast({
          title: 'Error',
          description: result.error,
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Error:', error)
      toast({
        title: 'Error',
        description: 'Error de conexión',
        variant: 'destructive',
      })
    }
  }

  const handleCambiarEstado = async (nuevoEstado: string) => {
    if (!selectedFactura) return

    try {
      const response = await fetch(`/api/facturas/${selectedFactura.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado }),
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: 'Estado actualizado',
          description: `La factura ahora está ${getEstadoFacturaLabel(nuevoEstado as any)}`,
        })
        setShowDetail(false)
        fetchFacturas()
      }
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
    }).format(value)
  }

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })
  }

  const getEstadoBadge = (estado: string) => {
    const config: Record<string, { bg: string; icon: React.ReactNode }> = {
      PENDIENTE: { bg: 'bg-yellow-500', icon: <Clock className="h-3 w-3" /> },
      PAGADA: { bg: 'bg-green-500', icon: <CheckCircle className="h-3 w-3" /> },
      VENCIDA: { bg: 'bg-red-500', icon: <AlertCircle className="h-3 w-3" /> },
      ANULADA: { bg: 'bg-gray-500', icon: <XCircle className="h-3 w-3" /> },
    }
    const c = config[estado] || { bg: 'bg-gray-500', icon: null }
    return (
      <Badge className={`${c.bg} text-white border-0 gap-1`}>
        {c.icon}
        {getEstadoFacturaLabel(estado as any)}
      </Badge>
    )
  }

  // Cálculo de totales para el resumen
  const totalPendiente = facturas
    .filter(f => f.estado === 'PENDIENTE')
    .reduce((sum, f) => sum + f.total, 0)
  const totalPagado = facturas
    .filter(f => f.estado === 'PAGADA')
    .reduce((sum, f) => sum + f.total, 0)
  const totalVencido = facturas
    .filter(f => f.estado === 'VENCIDA')
    .reduce((sum, f) => sum + f.total, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Facturación</h1>
          <p className="text-muted-foreground">
            Gestiona las facturas ({total} registradas)
          </p>
        </div>
        <Button onClick={() => handleOpenForm()}>
          <Plus className="mr-2 h-4 w-4" />
          Nueva Factura
        </Button>
      </div>

      {/* Resumen */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pendiente de Cobro</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{formatCurrency(totalPendiente)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cobrado (página actual)</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totalPagado)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vencido</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatCurrency(totalVencido)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 sm:flex-row">
            <form onSubmit={(e) => { e.preventDefault(); setPage(1); fetchFacturas() }} className="flex gap-2 flex-1">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Buscar por número, cliente..."
                  className="pl-8"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <Button type="submit">Buscar</Button>
            </form>
            <Select value={filtroEstado || "_all"} onValueChange={(v) => { setFiltroEstado(v === "_all" ? "" : v); setPage(1) }}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="_all">Todos</SelectItem>
                {ESTADOS_FACTURA.map((e) => (
                  <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : facturas.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nº Factura</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Orden</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead className="text-right">Subtotal</TableHead>
                  <TableHead className="text-right">IVA</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="w-[70px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {facturas.map((factura) => (
                  <TableRow key={factura.id}>
                    <TableCell className="font-mono font-medium">
                      {factura.numero}
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {factura.cliente.nombre} {factura.cliente.apellido}
                        </div>
                        {factura.cliente.email && (
                          <div className="text-xs text-muted-foreground">
                            {factura.cliente.email}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {factura.orden ? (
                        <span className="font-mono text-sm">{factura.orden.numeroOrden}</span>
                      ) : '-'}
                    </TableCell>
                    <TableCell className="text-sm">
                      {formatDate(factura.fecha)}
                    </TableCell>
                    <TableCell className="text-right">{formatCurrency(factura.subtotal)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(factura.iva)}</TableCell>
                    <TableCell className="text-right font-bold">{formatCurrency(factura.total)}</TableCell>
                    <TableCell>{getEstadoBadge(factura.estado)}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => {
                            setSelectedFactura(factura)
                            setShowDetail(true)
                          }}>
                            <Eye className="mr-2 h-4 w-4" />
                            Ver detalle
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleOpenForm(factura)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            className="text-red-600"
                            onClick={() => {
                              setSelectedFactura(factura)
                              setShowDelete(true)
                            }}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Eliminar
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-12">
              <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-medium mb-2">No hay facturas</h3>
              <p className="text-muted-foreground mb-4">
                {search || filtroEstado 
                  ? 'No se encontraron resultados' 
                  : 'Comienza creando tu primera factura'}
              </p>
              {!search && !filtroEstado && (
                <Button onClick={() => handleOpenForm()}>
                  <Plus className="mr-2 h-4 w-4" />
                  Crear Factura
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Anterior
          </Button>
          <span className="text-sm text-muted-foreground">
            Página {page} de {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            Siguiente
          </Button>
        </div>
      )}

      {/* Form Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {isEditing ? 'Editar Factura' : 'Nueva Factura'}
            </DialogTitle>
            <DialogDescription>
              {isEditing ? 'Modifica los datos de la factura' : 'Completa los datos para crear una factura'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>Cliente *</Label>
                <Select 
                  value={formData.clienteId || "_select"} 
                  onValueChange={(v) => { if (v !== "_select") setFormData({ ...formData, clienteId: v }) }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar cliente" />
                  </SelectTrigger>
                  <SelectContent>
                    {clientes.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.nombre} {c.apellido}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Orden de Servicio (opcional)</Label>
                <Select 
                  value={formData.ordenId || "_none"} 
                  onValueChange={(v) => setFormData({ ...formData, ordenId: v === "_none" ? "" : v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar orden" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_none">Ninguna</SelectItem>
                    {ordenes.map((o) => (
                      <SelectItem key={o.id} value={o.id}>
                        {o.numeroOrden} - {o.cliente?.nombre || 'Cliente'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {isEditing && (
                <div className="space-y-2">
                  <Label>Estado</Label>
                  <Select 
                    value={formData.estado} 
                    onValueChange={(v) => setFormData({ ...formData, estado: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ESTADOS_FACTURA.map((e) => (
                        <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Subtotal *</Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.subtotal}
                    onChange={(e) => setFormData({ ...formData, subtotal: parseFloat(e.target.value) || 0 })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>IVA</Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.iva}
                    onChange={(e) => setFormData({ ...formData, iva: parseFloat(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <div className="p-3 bg-muted/50 rounded-lg flex justify-between items-center">
                <span className="font-medium">Total:</span>
                <span className="text-xl font-bold text-green-600">
                  {formatCurrency(formData.subtotal + formData.iva)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Fecha de Vencimiento</Label>
                  <Input
                    type="date"
                    value={formData.fechaVencimiento}
                    onChange={(e) => setFormData({ ...formData, fechaVencimiento: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Método de Pago</Label>
                  <Select 
                    value={formData.metodoPago} 
                    onValueChange={(v) => setFormData({ ...formData, metodoPago: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      {METODOS_PAGO.map((m) => (
                        <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Notas</Label>
                <Textarea
                  value={formData.notas}
                  onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
                  rows={2}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Guardando...' : (isEditing ? 'Actualizar' : 'Crear')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Detalle de Factura
            </DialogTitle>
          </DialogHeader>
          {selectedFactura && (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-mono font-bold">{selectedFactura.numero}</p>
                  <p className="text-sm text-muted-foreground">
                    Fecha: {formatDate(selectedFactura.fecha)}
                  </p>
                </div>
                {getEstadoBadge(selectedFactura.estado)}
              </div>

              <Separator />

              {/* Cliente */}
              <div>
                <Label className="text-muted-foreground">Cliente</Label>
                <p className="font-medium text-lg">
                  {selectedFactura.cliente.nombre} {selectedFactura.cliente.apellido}
                </p>
                {selectedFactura.cliente.email && (
                  <p className="text-sm text-muted-foreground">{selectedFactura.cliente.email}</p>
                )}
              </div>

              {/* Orden */}
              {selectedFactura.orden && (
                <div>
                  <Label className="text-muted-foreground">Orden de Servicio</Label>
                  <p className="font-mono">{selectedFactura.orden.numeroOrden}</p>
                </div>
              )}

              {/* Montos */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatCurrency(selectedFactura.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">IVA</span>
                  <span>{formatCurrency(selectedFactura.iva)}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-green-600">{formatCurrency(selectedFactura.total)}</span>
                </div>
              </div>

              {/* Otros datos */}
              {selectedFactura.fechaVencimiento && (
                <div>
                  <Label className="text-muted-foreground">Fecha de Vencimiento</Label>
                  <p>{formatDate(selectedFactura.fechaVencimiento)}</p>
                </div>
              )}

              {selectedFactura.metodoPago && (
                <div>
                  <Label className="text-muted-foreground">Método de Pago</Label>
                  <p>{METODOS_PAGO.find(m => m.value === selectedFactura.metodoPago)?.label}</p>
                </div>
              )}

              {selectedFactura.notas && (
                <div>
                  <Label className="text-muted-foreground">Notas</Label>
                  <p className="p-3 bg-muted/50 rounded-lg">{selectedFactura.notas}</p>
                </div>
              )}

              {/* Acciones */}
              <div className="flex gap-2">
                {selectedFactura.estado === 'PENDIENTE' && (
                  <Button 
                    className="flex-1" 
                    onClick={() => handleCambiarEstado('PAGADA')}
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Marcar como Pagada
                  </Button>
                )}
                {selectedFactura.estado === 'PENDIENTE' && (
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => handleCambiarEstado('VENCIDA')}
                  >
                    <AlertCircle className="mr-2 h-4 w-4" />
                    Marcar Vencida
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={showDelete} onOpenChange={setShowDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar factura?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará permanentemente la factura <strong>{selectedFactura?.numero}</strong>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
