'use client'

import { useEffect, useState, useCallback } from 'react'
import {
  Plus,
  Search,
  Edit,
  Trash2,
  ClipboardList,
  MoreHorizontal,
  Eye,
  User,
  Monitor,
  Wrench,
  DollarSign,
  Package,
  Clock,
  CheckCircle,
  XCircle,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { useToast } from '@/hooks/use-toast'
import {
  type Cliente,
  type CostoOrden,
  type Servicio,
  ESTADOS_ORDEN,
  PRIORIDADES_ORDEN,
  TIPOS_COSTO,
  getEstadoOrdenLabel,
  getPrioridadLabel,
} from '@/types'

// Tipo para orden con cliente incluido
type OrdenData = {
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
  estado: string
  prioridad: string
  fechaIngreso: string
  fechaEstimada: string | null
  fechaEntrega: string | null
  tecnicoAsignado: string | null
  notas: string | null
  totalCostos: number
  totalFacturado: number
  createdAt: string
  updatedAt: string
  cliente?: {
    id: string
    nombre: string
    apellido: string
    email: string | null
    telefono: string | null
  }
  _count?: {
    costos: number
    facturas: number
  }
}

export default function OrdenesPage() {
  const [ordenes, setOrdenes] = useState<OrdenData[]>([])
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [costos, setCostos] = useState<CostoOrden[]>([])
  const [servicios, setServicios] = useState<Servicio[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filtroEstado, setFiltroEstado] = useState<string>('')
  const [filtroPrioridad, setFiltroPrioridad] = useState<string>('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const { toast } = useToast()

  // Dialog states
  const [showForm, setShowForm] = useState(false)
  const [showDetail, setShowDetail] = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const [showCostos, setShowCostos] = useState(false)
  const [selectedOrden, setSelectedOrden] = useState<OrdenData | null>(null)
  const [isEditing, setIsEditing] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    clienteId: '',
    equipoTipo: '',
    equipoMarca: '',
    equipoModelo: '',
    equipoSerial: '',
    problemaReportado: '',
    diagnostico: '',
    solucion: '',
    estado: 'PENDIENTE',
    prioridad: 'MEDIA',
    fechaEstimada: '',
    tecnicoAsignado: '',
    notas: '',
  })
  const [saving, setSaving] = useState(false)

  // Costos form
  const [costoForm, setCostoForm] = useState({
    concepto: '',
    tipo: 'MANO_OBRA',
    cantidad: 1,
    precioUnitario: 0,
    notas: '',
    servicioId: '',
  })
  const [savingCosto, setSavingCosto] = useState(false)
  const [totalCostos, setTotalCostos] = useState(0)

  const fetchOrdenes = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (filtroEstado) params.append('estado', filtroEstado)
      if (filtroPrioridad) params.append('prioridad', filtroPrioridad)
      params.append('page', page.toString())
      params.append('limit', '10')

      const response = await fetch(`/api/ordenes?${params.toString()}`)
      const result = await response.json()

      if (result.success) {
        setOrdenes(result.data || [])
        setTotalPages(result.pagination?.totalPages || 1)
        setTotal(result.pagination?.total || 0)
      }
    } catch (error) {
      console.error('Error:', error)
      toast({
        title: 'Error',
        description: 'Error al cargar órdenes',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }, [search, filtroEstado, filtroPrioridad, page, toast])

  const fetchClientes = async () => {
    try {
      const response = await fetch('/api/clientes?limit=100')
      const result = await response.json()
      if (result.success) {
        setClientes(result.data || [])
      }
    } catch (error) {
      console.error('Error fetching clientes:', error)
    }
  }

  const fetchServicios = async () => {
    try {
      const response = await fetch('/api/servicios?activos=true&limit=100')
      const result = await response.json()
      if (result.success) {
        setServicios(result.data || [])
      }
    } catch (error) {
      console.error('Error fetching servicios:', error)
    }
  }

  const fetchCostos = async (ordenId: string) => {
    try {
      const response = await fetch(`/api/costos?ordenId=${ordenId}`)
      const result = await response.json()
      if (result.success) {
        setCostos(result.data || [])
        setTotalCostos(result.total || 0)
      }
    } catch (error) {
      console.error('Error fetching costos:', error)
    }
  }

  useEffect(() => {
    fetchOrdenes()
    fetchClientes()
    fetchServicios()
  }, [fetchOrdenes])

  const handleOpenForm = async (orden?: OrdenData) => {
    await fetchClientes()
    if (orden) {
      setIsEditing(true)
      setSelectedOrden(orden)
      setFormData({
        clienteId: orden.clienteId,
        equipoTipo: orden.equipoTipo || '',
        equipoMarca: orden.equipoMarca || '',
        equipoModelo: orden.equipoModelo || '',
        equipoSerial: orden.equipoSerial || '',
        problemaReportado: orden.problemaReportado || '',
        diagnostico: orden.diagnostico || '',
        solucion: orden.solucion || '',
        estado: orden.estado || 'PENDIENTE',
        prioridad: orden.prioridad || 'MEDIA',
        fechaEstimada: orden.fechaEstimada 
          ? new Date(orden.fechaEstimada).toISOString().split('T')[0] 
          : '',
        tecnicoAsignado: orden.tecnicoAsignado || '',
        notas: orden.notas || '',
      })
    } else {
      setIsEditing(false)
      setSelectedOrden(null)
      setFormData({
        clienteId: '',
        equipoTipo: '',
        equipoMarca: '',
        equipoModelo: '',
        equipoSerial: '',
        problemaReportado: '',
        diagnostico: '',
        solucion: '',
        estado: 'PENDIENTE',
        prioridad: 'MEDIA',
        fechaEstimada: '',
        tecnicoAsignado: '',
        notas: '',
      })
    }
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const url = isEditing && selectedOrden 
        ? `/api/ordenes/${selectedOrden.id}` 
        : '/api/ordenes'
      
      const method = isEditing ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          fechaEstimada: formData.fechaEstimada || null,
        }),
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: isEditing ? 'Orden actualizada' : 'Orden creada',
          description: result.message,
        })
        setShowForm(false)
        fetchOrdenes()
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
    if (!selectedOrden) return

    try {
      const response = await fetch(`/api/ordenes/${selectedOrden.id}`, {
        method: 'DELETE',
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: 'Orden eliminada',
          description: result.message,
        })
        setShowDelete(false)
        setSelectedOrden(null)
        fetchOrdenes()
      } else {
        toast({
          title: 'Error',
          description: result.error,
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const handleOpenCostos = async (orden: OrdenData) => {
    setSelectedOrden(orden)
    await fetchCostos(orden.id)
    await fetchServicios()
    setShowCostos(true)
  }

  const handleServicioSelect = (servicioId: string) => {
    if (servicioId === '_custom') {
      setCostoForm({
        concepto: '',
        tipo: 'MANO_OBRA',
        cantidad: 1,
        precioUnitario: 0,
        notas: '',
        servicioId: '_custom',
      })
    } else {
      const servicio = servicios.find(s => s.id === servicioId)
      if (servicio) {
        setCostoForm({
          concepto: servicio.nombre,
          tipo: 'MANO_OBRA',
          cantidad: 1,
          precioUnitario: servicio.precio,
          notas: servicio.descripcion || '',
          servicioId: servicio.id,
        })
      }
    }
  }

  const handleAddCosto = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedOrden) return
    setSavingCosto(true)

    try {
      const response = await fetch('/api/costos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ordenId: selectedOrden.id,
          concepto: costoForm.concepto,
          tipo: costoForm.tipo,
          cantidad: costoForm.cantidad,
          precioUnitario: costoForm.precioUnitario,
          notas: costoForm.notas,
        }),
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: 'Costo agregado',
          description: result.message,
        })
        setCostoForm({
          concepto: '',
          tipo: 'MANO_OBRA',
          cantidad: 1,
          precioUnitario: 0,
          notas: '',
          servicioId: '',
        })
        fetchCostos(selectedOrden.id)
        fetchOrdenes()
      } else {
        toast({
          title: 'Error',
          description: result.error,
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setSavingCosto(false)
    }
  }

  const handleDeleteCosto = async (costoId: string) => {
    try {
      const response = await fetch(`/api/costos/${costoId}`, {
        method: 'DELETE',
      })

      const result = await response.json()

      if (result.success && selectedOrden) {
        toast({
          title: 'Costo eliminado',
          description: result.message,
        })
        fetchCostos(selectedOrden.id)
        fetchOrdenes()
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
    }).format(value || 0)
  }

  const formatDate = (date: Date | string) => {
    try {
      return new Date(date).toLocaleDateString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    } catch {
      return '-'
    }
  }

  const getEstadoBadge = (estado: string) => {
    const config: Record<string, { bg: string; icon: React.ReactNode }> = {
      PENDIENTE: { bg: 'bg-yellow-500', icon: <Clock className="h-3 w-3" /> },
      EN_PROCESO: { bg: 'bg-blue-500', icon: <Wrench className="h-3 w-3" /> },
      ESPERANDO_REPUESTOS: { bg: 'bg-orange-500', icon: <Package className="h-3 w-3" /> },
      COMPLETADO: { bg: 'bg-green-500', icon: <CheckCircle className="h-3 w-3" /> },
      ENTREGADO: { bg: 'bg-emerald-600', icon: <CheckCircle className="h-3 w-3" /> },
      CANCELADO: { bg: 'bg-red-500', icon: <XCircle className="h-3 w-3" /> },
    }
    const c = config[estado] || { bg: 'bg-gray-500', icon: null }
    return (
      <Badge className={`${c.bg} text-white border-0 gap-1`}>
        {c.icon}
        {getEstadoOrdenLabel(estado as any) || estado}
      </Badge>
    )
  }

  const getPrioridadBadge = (prioridad: string) => {
    const config: Record<string, string> = {
      BAJA: 'bg-gray-400',
      MEDIA: 'bg-blue-400',
      ALTA: 'bg-orange-400',
      URGENTE: 'bg-red-500',
    }
    return (
      <Badge className={`${config[prioridad] || 'bg-gray-400'} text-white border-0`}>
        {getPrioridadLabel(prioridad as any) || prioridad}
      </Badge>
    )
  }

  const getClienteNombre = (orden: OrdenData) => {
    if (orden.cliente) {
      return `${orden.cliente.nombre} ${orden.cliente.apellido}`
    }
    return 'Cliente no disponible'
  }

  const getClienteTelefono = (orden: OrdenData) => {
    return orden.cliente?.telefono || null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Órdenes de Servicio</h1>
          <p className="text-muted-foreground">
            Gestiona las órdenes de trabajo ({total} registradas)
          </p>
        </div>
        <Button onClick={() => handleOpenForm()}>
          <Plus className="mr-2 h-4 w-4" />
          Nueva Orden
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 sm:flex-row">
            <form onSubmit={(e) => { e.preventDefault(); setPage(1); fetchOrdenes() }} className="flex gap-2 flex-1">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Buscar por número, cliente, problema..."
                  className="pl-8"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <Button type="submit">Buscar</Button>
            </form>
            <div className="flex gap-2">
              <Select value={filtroEstado || "_all"} onValueChange={(v) => { setFiltroEstado(v === "_all" ? "" : v); setPage(1) }}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="_all">Todos</SelectItem>
                  {ESTADOS_ORDEN.map((e) => (
                    <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filtroPrioridad || "_all"} onValueChange={(v) => { setFiltroPrioridad(v === "_all" ? "" : v); setPage(1) }}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Prioridad" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="_all">Todas</SelectItem>
                  {PRIORIDADES_ORDEN.map((p) => (
                    <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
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
          ) : ordenes.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nº Orden</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Equipo</TableHead>
                  <TableHead>Problema</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Prioridad</TableHead>
                  <TableHead className="text-right">Costos</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead className="w-[70px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ordenes.map((orden) => (
                  <TableRow key={orden.id}>
                    <TableCell className="font-mono font-medium">
                      {orden.numeroOrden}
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {getClienteNombre(orden)}
                        </div>
                        {getClienteTelefono(orden) && (
                          <div className="text-xs text-muted-foreground">
                            {getClienteTelefono(orden)}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {orden.equipoTipo ? (
                        <div>
                          <div className="font-medium">{orden.equipoTipo}</div>
                          {orden.equipoMarca && (
                            <div className="text-xs text-muted-foreground">
                              {orden.equipoMarca} {orden.equipoModelo}
                            </div>
                          )}
                        </div>
                      ) : '-'}
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">
                      {orden.problemaReportado || '-'}
                    </TableCell>
                    <TableCell>{getEstadoBadge(orden.estado)}</TableCell>
                    <TableCell>{getPrioridadBadge(orden.prioridad)}</TableCell>
                    <TableCell className="text-right">
                      <span className="font-medium text-green-600">
                        {formatCurrency(orden.totalCostos)}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(orden.createdAt)}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => {
                            setSelectedOrden(orden)
                            setShowDetail(true)
                          }}>
                            <Eye className="mr-2 h-4 w-4" />
                            Ver detalle
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleOpenCostos(orden)}>
                            <DollarSign className="mr-2 h-4 w-4" />
                            Gestionar costos
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleOpenForm(orden)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="text-red-600"
                            onClick={() => {
                              setSelectedOrden(orden)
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
              <ClipboardList className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-medium mb-2">No hay órdenes</h3>
              <p className="text-muted-foreground mb-4">
                {search || filtroEstado || filtroPrioridad 
                  ? 'No se encontraron resultados' 
                  : 'Comienza creando tu primera orden de servicio'}
              </p>
              {!search && !filtroEstado && !filtroPrioridad && (
                <Button onClick={() => handleOpenForm()}>
                  <Plus className="mr-2 h-4 w-4" />
                  Crear Orden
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
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {isEditing ? 'Editar Orden de Servicio' : 'Nueva Orden de Servicio'}
            </DialogTitle>
            <DialogDescription>
              {isEditing ? 'Modifica los datos de la orden' : 'Completa los datos para crear una nueva orden'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              {/* Cliente */}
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
                        {c.nombre} {c.apellido} {c.telefono ? `(${c.telefono})` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Estado y Prioridad */}
              <div className="grid grid-cols-2 gap-4">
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
                      {ESTADOS_ORDEN.map((e) => (
                        <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Prioridad</Label>
                  <Select 
                    value={formData.prioridad} 
                    onValueChange={(v) => setFormData({ ...formData, prioridad: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRIORIDADES_ORDEN.map((p) => (
                        <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator />

              {/* Equipo */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Monitor className="h-4 w-4" />
                  Datos del Equipo
                </Label>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tipo de Equipo</Label>
                  <Input
                    placeholder="Ej: Notebook, PC, Impresora..."
                    value={formData.equipoTipo}
                    onChange={(e) => setFormData({ ...formData, equipoTipo: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Marca</Label>
                  <Input
                    placeholder="Ej: HP, Dell, Lenovo..."
                    value={formData.equipoMarca}
                    onChange={(e) => setFormData({ ...formData, equipoMarca: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Modelo</Label>
                  <Input
                    value={formData.equipoModelo}
                    onChange={(e) => setFormData({ ...formData, equipoModelo: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Nº de Serie</Label>
                  <Input
                    value={formData.equipoSerial}
                    onChange={(e) => setFormData({ ...formData, equipoSerial: e.target.value })}
                  />
                </div>
              </div>

              <Separator />

              {/* Problema y Diagnóstico */}
              <div className="space-y-2">
                <Label>Problema Reportado</Label>
                <Textarea
                  placeholder="Describe el problema reportado por el cliente..."
                  value={formData.problemaReportado}
                  onChange={(e) => setFormData({ ...formData, problemaReportado: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>Diagnóstico</Label>
                <Textarea
                  placeholder="Diagnóstico técnico..."
                  value={formData.diagnostico}
                  onChange={(e) => setFormData({ ...formData, diagnostico: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>Solución</Label>
                <Textarea
                  placeholder="Solución aplicada..."
                  value={formData.solucion}
                  onChange={(e) => setFormData({ ...formData, solucion: e.target.value })}
                  rows={3}
                />
              </div>

              <Separator />

              {/* Otros datos */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Fecha Estimada de Entrega</Label>
                  <Input
                    type="date"
                    value={formData.fechaEstimada}
                    onChange={(e) => setFormData({ ...formData, fechaEstimada: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Técnico Asignado</Label>
                  <Input
                    value={formData.tecnicoAsignado}
                    onChange={(e) => setFormData({ ...formData, tecnicoAsignado: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Notas adicionales</Label>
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
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5" />
              Detalle de Orden
            </DialogTitle>
          </DialogHeader>
          {selectedOrden && (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-mono font-bold">{selectedOrden.numeroOrden}</p>
                  <p className="text-sm text-muted-foreground">
                    Creada: {formatDate(selectedOrden.createdAt)}
                  </p>
                </div>
                <div className="flex gap-2">
                  {getEstadoBadge(selectedOrden.estado)}
                  {getPrioridadBadge(selectedOrden.prioridad)}
                </div>
              </div>

              {/* Cliente */}
              <Card>
                <CardContent className="pt-4">
                  <Label className="text-muted-foreground flex items-center gap-2 mb-2">
                    <User className="h-4 w-4" />
                    Cliente
                  </Label>
                  <p className="font-medium">{getClienteNombre(selectedOrden)}</p>
                  {selectedOrden.cliente?.email && (
                    <p className="text-sm text-muted-foreground">{selectedOrden.cliente.email}</p>
                  )}
                  {selectedOrden.cliente?.telefono && (
                    <p className="text-sm text-muted-foreground">Tel: {selectedOrden.cliente.telefono}</p>
                  )}
                </CardContent>
              </Card>

              {/* Equipo */}
              {selectedOrden.equipoTipo && (
                <Card>
                  <CardContent className="pt-4">
                    <Label className="text-muted-foreground flex items-center gap-2 mb-2">
                      <Monitor className="h-4 w-4" />
                      Equipo
                    </Label>
                    <p className="font-medium">{selectedOrden.equipoTipo}</p>
                    {selectedOrden.equipoMarca && (
                      <p className="text-sm text-muted-foreground">Marca: {selectedOrden.equipoMarca}</p>
                    )}
                    {selectedOrden.equipoModelo && (
                      <p className="text-sm text-muted-foreground">Modelo: {selectedOrden.equipoModelo}</p>
                    )}
                    {selectedOrden.equipoSerial && (
                      <p className="text-sm text-muted-foreground">S/N: {selectedOrden.equipoSerial}</p>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Problema, Diagnóstico, Solución */}
              <div className="space-y-4">
                {selectedOrden.problemaReportado && (
                  <div>
                    <Label className="text-muted-foreground">Problema Reportado</Label>
                    <p className="mt-1 p-3 bg-muted/50 rounded-lg">{selectedOrden.problemaReportado}</p>
                  </div>
                )}
                {selectedOrden.diagnostico && (
                  <div>
                    <Label className="text-muted-foreground">Diagnóstico</Label>
                    <p className="mt-1 p-3 bg-blue-50 rounded-lg">{selectedOrden.diagnostico}</p>
                  </div>
                )}
                {selectedOrden.solucion && (
                  <div>
                    <Label className="text-muted-foreground">Solución</Label>
                    <p className="mt-1 p-3 bg-green-50 rounded-lg">{selectedOrden.solucion}</p>
                  </div>
                )}
              </div>

              {/* Costos y Totales */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-muted/50 rounded-lg text-center">
                  <p className="text-sm text-muted-foreground">Total Costos</p>
                  <p className="text-2xl font-bold text-red-600">
                    {formatCurrency(selectedOrden.totalCostos)}
                  </p>
                </div>
                <div className="p-4 bg-muted/50 rounded-lg text-center">
                  <p className="text-sm text-muted-foreground">Total Facturado</p>
                  <p className="text-2xl font-bold text-green-600">
                    {formatCurrency(selectedOrden.totalFacturado)}
                  </p>
                </div>
              </div>

              {selectedOrden.notas && (
                <div>
                  <Label className="text-muted-foreground">Notas</Label>
                  <p className="mt-1 p-3 bg-muted/50 rounded-lg">{selectedOrden.notas}</p>
                </div>
              )}

              {selectedOrden.tecnicoAsignado && (
                <p className="text-sm text-muted-foreground">
                  <strong>Técnico:</strong> {selectedOrden.tecnicoAsignado}
                </p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Costos Dialog */}
      <Dialog open={showCostos} onOpenChange={setShowCostos}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Gestionar Costos</DialogTitle>
            <DialogDescription>
              Orden: {selectedOrden?.numeroOrden}
            </DialogDescription>
          </DialogHeader>
          
          <Tabs defaultValue="lista" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="lista">Lista de Costos</TabsTrigger>
              <TabsTrigger value="agregar">Agregar Costo</TabsTrigger>
            </TabsList>
            
            <TabsContent value="lista" className="space-y-4">
              {costos.length > 0 ? (
                <>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Concepto</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead className="text-center">Cant.</TableHead>
                        <TableHead className="text-right">Precio Unit.</TableHead>
                        <TableHead className="text-right">Subtotal</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {costos.map((costo) => (
                        <TableRow key={costo.id}>
                          <TableCell>{costo.concepto}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{TIPOS_COSTO.find(t => t.value === costo.tipo)?.label || costo.tipo}</Badge>
                          </TableCell>
                          <TableCell className="text-center">{costo.cantidad}</TableCell>
                          <TableCell className="text-right">{formatCurrency(costo.precioUnitario)}</TableCell>
                          <TableCell className="text-right font-medium">{formatCurrency(costo.subtotal)}</TableCell>
                          <TableCell>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => handleDeleteCosto(costo.id)}
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <div className="flex justify-between items-center p-4 bg-muted/50 rounded-lg">
                    <span className="font-medium">Total Costos:</span>
                    <span className="text-2xl font-bold text-red-600">
                      {formatCurrency(totalCostos)}
                    </span>
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <DollarSign className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <p>No hay costos registrados</p>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="agregar">
              <form onSubmit={handleAddCosto} className="space-y-4">
                {/* Selector de servicio predefinido */}
                <div className="space-y-2">
                  <Label>Seleccionar Servicio (opcional)</Label>
                  <Select 
                    value={costoForm.servicioId || "_none"} 
                    onValueChange={(v) => handleServicioSelect(v)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar servicio del catálogo..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="_none">-- Escribir manualmente --</SelectItem>
                      {servicios.filter(s => s.activo).map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.nombre} - {formatCurrency(s.precio)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {servicios.length === 0 && (
                    <p className="text-xs text-muted-foreground">
                      No hay servicios definidos. <a href="/servicios" className="text-primary underline">Crear servicios</a>
                    </p>
                  )}
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2 col-span-2">
                    <Label>Concepto *</Label>
                    <Input
                      placeholder="Ej: Reparación de placa madre"
                      value={costoForm.concepto}
                      onChange={(e) => setCostoForm({ ...costoForm, concepto: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Tipo *</Label>
                    <Select 
                      value={costoForm.tipo} 
                      onValueChange={(v) => setCostoForm({ ...costoForm, tipo: v })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TIPOS_COSTO.map((t) => (
                          <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div></div>
                  <div className="space-y-2">
                    <Label>Cantidad</Label>
                    <Input
                      type="number"
                      min="1"
                      step="1"
                      value={costoForm.cantidad}
                      onChange={(e) => setCostoForm({ ...costoForm, cantidad: parseFloat(e.target.value) || 1 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Precio Unitario *</Label>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={costoForm.precioUnitario}
                      onChange={(e) => setCostoForm({ ...costoForm, precioUnitario: parseFloat(e.target.value) || 0 })}
                      required
                    />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label>Notas</Label>
                    <Textarea
                      value={costoForm.notas}
                      onChange={(e) => setCostoForm({ ...costoForm, notas: e.target.value })}
                      rows={2}
                    />
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <div className="text-sm text-muted-foreground">
                    Subtotal: <span className="font-bold text-foreground">{formatCurrency(costoForm.cantidad * costoForm.precioUnitario)}</span>
                  </div>
                  <Button type="submit" disabled={savingCosto}>
                    {savingCosto ? 'Agregando...' : 'Agregar Costo'}
                  </Button>
                </div>
              </form>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={showDelete} onOpenChange={setShowDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar orden?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará permanentemente la orden <strong>{selectedOrden?.numeroOrden}</strong> y todos sus costos asociados.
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
