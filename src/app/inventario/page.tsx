'use client'

import { useEffect, useState, useCallback } from 'react'
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Package,
  MoreHorizontal,
  Eye,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Barcode,
  MapPin,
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
import { useToast } from '@/hooks/use-toast'
import { type Inventario } from '@/types'

interface InventarioItem extends Inventario {
  stockBajo?: boolean
}

const CATEGORIAS = [
  { value: 'MEMORIA', label: 'Memorias RAM' },
  { value: 'ALMACENAMIENTO', label: 'Almacenamiento' },
  { value: 'PROCESADOR', label: 'Procesadores' },
  { value: 'PLACA_VIDEO', label: 'Placas de Video' },
  { value: 'FUENTE', label: 'Fuentes de Poder' },
  { value: 'MONITOR', label: 'Monitores' },
  { value: 'PERIFERICOS', label: 'Periféricos' },
  { value: 'CABLES', label: 'Cables y Adaptadores' },
  { value: 'HERRAMIENTAS', label: 'Herramientas' },
  { value: 'SOFTWARE', label: 'Software' },
  { value: 'OTROS', label: 'Otros' },
]

export default function InventarioPage() {
  const [items, setItems] = useState<InventarioItem[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filtroCategoria, setFiltroCategoria] = useState<string>('')
  const [mostrarStockBajo, setMostrarStockBajo] = useState(false)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const { toast } = useToast()

  // Dialog states
  const [showForm, setShowForm] = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const [selectedItem, setSelectedItem] = useState<InventarioItem | null>(null)
  const [isEditing, setIsEditing] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    codigo: '',
    nombre: '',
    descripcion: '',
    categoria: '',
    cantidad: 0,
    precioCompra: 0,
    precioVenta: 0,
    stockMinimo: 0,
    ubicacion: '',
  })
  const [saving, setSaving] = useState(false)

  const fetchItems = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (filtroCategoria) params.append('categoria', filtroCategoria)
      if (mostrarStockBajo) params.append('stockBajo', 'true')
      params.append('page', page.toString())
      params.append('limit', '10')

      const response = await fetch(`/api/inventario?${params.toString()}`)
      const result = await response.json()

      if (result.success) {
        setItems(result.data.map((item: Inventario) => ({
          ...item,
          stockBajo: item.cantidad <= item.stockMinimo
        })))
        setTotalPages(result.pagination.totalPages)
        setTotal(result.pagination.total)
      }
    } catch (error) {
      console.error('Error:', error)
      toast({
        title: 'Error',
        description: 'Error al cargar inventario',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }, [search, filtroCategoria, mostrarStockBajo, page, toast])

  useEffect(() => {
    fetchItems()
  }, [fetchItems])

  const handleOpenForm = (item?: InventarioItem) => {
    if (item) {
      setIsEditing(true)
      setSelectedItem(item)
      setFormData({
        codigo: item.codigo,
        nombre: item.nombre,
        descripcion: item.descripcion || '',
        categoria: item.categoria || '',
        cantidad: item.cantidad,
        precioCompra: item.precioCompra,
        precioVenta: item.precioVenta,
        stockMinimo: item.stockMinimo,
        ubicacion: item.ubicacion || '',
      })
    } else {
      setIsEditing(false)
      setSelectedItem(null)
      setFormData({
        codigo: '',
        nombre: '',
        descripcion: '',
        categoria: '',
        cantidad: 0,
        precioCompra: 0,
        precioVenta: 0,
        stockMinimo: 0,
        ubicacion: '',
      })
    }
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const url = isEditing && selectedItem 
        ? `/api/inventario/${selectedItem.id}` 
        : '/api/inventario'
      
      const method = isEditing ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: isEditing ? 'Item actualizado' : 'Item creado',
          description: result.message,
        })
        setShowForm(false)
        fetchItems()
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
    if (!selectedItem) return

    try {
      const response = await fetch(`/api/inventario/${selectedItem.id}`, {
        method: 'DELETE',
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: 'Item eliminado',
          description: result.message,
        })
        setShowDelete(false)
        setSelectedItem(null)
        fetchItems()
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

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
    }).format(value)
  }

  // Estadísticas
  const itemsStockBajo = items.filter(i => i.stockBajo).length
  const valorTotalInventario = items.reduce((sum, i) => sum + (i.cantidad * i.precioCompra), 0)
  const margenPromedio = items.length > 0 
    ? items.reduce((sum, i) => {
        const margen = i.precioVenta > 0 ? ((i.precioVenta - i.precioCompra) / i.precioVenta) * 100 : 0
        return sum + margen
      }, 0) / items.length 
    : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inventario</h1>
          <p className="text-muted-foreground">
            Gestiona el stock de repuestos y materiales ({total} items)
          </p>
        </div>
        <Button onClick={() => handleOpenForm()}>
          <Plus className="mr-2 h-4 w-4" />
          Nuevo Item
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valor del Inventario</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(valorTotalInventario)}</div>
            <p className="text-xs text-muted-foreground">
              Costo total en stock
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Stock Bajo</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{itemsStockBajo}</div>
            <p className="text-xs text-muted-foreground">
              Items por debajo del mínimo
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Margen Promedio</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{margenPromedio.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              Entre compra y venta
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 sm:flex-row">
            <form onSubmit={(e) => { e.preventDefault(); setPage(1); fetchItems() }} className="flex gap-2 flex-1">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Buscar por código, nombre..."
                  className="pl-8"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <Button type="submit">Buscar</Button>
            </form>
            <div className="flex gap-2">
              <Select value={filtroCategoria || "_all"} onValueChange={(v) => { setFiltroCategoria(v === "_all" ? "" : v); setPage(1) }}>
                <SelectTrigger className="w-44">
                  <SelectValue placeholder="Categoría" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="_all">Todas</SelectItem>
                  {CATEGORIAS.map((c) => (
                    <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button 
                variant={mostrarStockBajo ? "default" : "outline"} 
                onClick={() => { setMostrarStockBajo(!mostrarStockBajo); setPage(1) }}
              >
                <AlertTriangle className="mr-2 h-4 w-4" />
                Stock Bajo
              </Button>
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
          ) : items.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Código</TableHead>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Categoría</TableHead>
                  <TableHead className="text-center">Stock</TableHead>
                  <TableHead className="text-right">Precio Compra</TableHead>
                  <TableHead className="text-right">Precio Venta</TableHead>
                  <TableHead>Ubicación</TableHead>
                  <TableHead className="w-[70px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id} className={item.stockBajo ? 'bg-orange-50' : ''}>
                    <TableCell className="font-mono font-medium">
                      <div className="flex items-center gap-2">
                        <Barcode className="h-4 w-4 text-muted-foreground" />
                        {item.codigo}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{item.nombre}</div>
                        {item.descripcion && (
                          <div className="text-xs text-muted-foreground truncate max-w-[200px]">
                            {item.descripcion}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {item.categoria ? (
                        <Badge variant="outline">
                          {CATEGORIAS.find(c => c.value === item.categoria)?.label || item.categoria}
                        </Badge>
                      ) : '-'}
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-2">
                        <span className={`font-bold ${item.stockBajo ? 'text-orange-600' : ''}`}>
                          {item.cantidad}
                        </span>
                        {item.stockBajo && (
                          <AlertTriangle className="h-4 w-4 text-orange-500" />
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Mín: {item.stockMinimo}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">{formatCurrency(item.precioCompra)}</TableCell>
                    <TableCell className="text-right font-medium text-green-600">
                      {formatCurrency(item.precioVenta)}
                    </TableCell>
                    <TableCell>
                      {item.ubicacion ? (
                        <div className="flex items-center gap-1 text-sm">
                          <MapPin className="h-3 w-3 text-muted-foreground" />
                          {item.ubicacion}
                        </div>
                      ) : '-'}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleOpenForm(item)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            className="text-red-600"
                            onClick={() => {
                              setSelectedItem(item)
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
              <Package className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-medium mb-2">No hay items en inventario</h3>
              <p className="text-muted-foreground mb-4">
                {search || filtroCategoria || mostrarStockBajo 
                  ? 'No se encontraron resultados' 
                  : 'Comienza agregando tu primer item al inventario'}
              </p>
              {!search && !filtroCategoria && !mostrarStockBajo && (
                <Button onClick={() => handleOpenForm()}>
                  <Plus className="mr-2 h-4 w-4" />
                  Agregar Item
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
              {isEditing ? 'Editar Item' : 'Nuevo Item de Inventario'}
            </DialogTitle>
            <DialogDescription>
              {isEditing ? 'Modifica los datos del item' : 'Agrega un nuevo item al inventario'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Código *</Label>
                  <Input
                    placeholder="Ej: MEM-001"
                    value={formData.codigo}
                    onChange={(e) => setFormData({ ...formData, codigo: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Categoría</Label>
                  <Select 
                    value={formData.categoria || "_none"} 
                    onValueChange={(v) => setFormData({ ...formData, categoria: v === "_none" ? "" : v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIAS.map((c) => (
                        <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Nombre *</Label>
                <Input
                  placeholder="Ej: Memoria RAM DDR4 8GB"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Descripción</Label>
                <Textarea
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Cantidad</Label>
                  <Input
                    type="number"
                    min="0"
                    step="1"
                    value={formData.cantidad}
                    onChange={(e) => setFormData({ ...formData, cantidad: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Stock Mínimo</Label>
                  <Input
                    type="number"
                    min="0"
                    step="1"
                    value={formData.stockMinimo}
                    onChange={(e) => setFormData({ ...formData, stockMinimo: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Ubicación</Label>
                  <Input
                    placeholder="Ej: Estante A-1"
                    value={formData.ubicacion}
                    onChange={(e) => setFormData({ ...formData, ubicacion: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Precio de Compra</Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.precioCompra}
                    onChange={(e) => setFormData({ ...formData, precioCompra: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Precio de Venta</Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.precioVenta}
                    onChange={(e) => setFormData({ ...formData, precioVenta: parseFloat(e.target.value) || 0 })}
                  />
                </div>
              </div>

              {formData.precioCompra > 0 && formData.precioVenta > 0 && (
                <div className="p-3 bg-muted/50 rounded-lg flex justify-between items-center">
                  <span className="text-sm">Margen de ganancia:</span>
                  <span className={`font-bold ${
                    ((formData.precioVenta - formData.precioCompra) / formData.precioVenta * 100) > 20 
                      ? 'text-green-600' 
                      : 'text-orange-600'
                  }`}>
                    {((formData.precioVenta - formData.precioCompra) / formData.precioVenta * 100).toFixed(1)}%
                  </span>
                </div>
              )}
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

      {/* Delete Confirmation */}
      <AlertDialog open={showDelete} onOpenChange={setShowDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar item?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará permanentemente el item <strong>{selectedItem?.nombre}</strong> del inventario.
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
