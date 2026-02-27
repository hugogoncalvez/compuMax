'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ClipboardList,
  Users,
  DollarSign,
  FileText,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
  Package,
  ArrowRight,
} from 'lucide-react'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import { Bar, BarChart, XAxis, YAxis, Pie, PieChart, Cell, ResponsiveContainer, Legend } from 'recharts'
import { useToast } from '@/hooks/use-toast'
import { ESTADOS_ORDEN, PRIORIDADES_ORDEN, getEstadoOrdenLabel, getPrioridadLabel, type OrdenServicio } from '@/types'

interface DashboardData {
  ordenesActivas: number
  ordenesCompletadas: number
  ordenesPendientes: number
  ordenesUrgentes: number
  ingresosMes: number
  gastosMes: number
  facturasPendientes: number
  clientesTotal: number
  ordenesPorEstado: { estado: string; cantidad: number }[]
  ordenesRecientes: (OrdenServicio & { cliente: { nombre: string; apellido: string } })[]
  ingresosVsGastos: { mes: string; ingresos: number; gastos: number }[]
}

const COLORS = ['#f59e0b', '#3b82f6', '#f97316', '#22c55e', '#059669', '#ef4444']

const chartConfig = {
  ingresos: {
    label: 'Ingresos',
    color: '#22c55e',
  },
  gastos: {
    label: 'Gastos',
    color: '#ef4444',
  },
} satisfies ChartConfig

const pieChartConfig = {
  cantidad: {
    label: 'Cantidad',
  },
} satisfies ChartConfig

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/dashboard')
      const result = await response.json()
      
      if (result.success) {
        setData(result.data)
      } else {
        toast({
          title: 'Error',
          description: result.error || 'Error al cargar datos del dashboard',
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Error:', error)
      toast({
        title: 'Error',
        description: 'Error de conexión al cargar datos',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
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
    const estadoInfo = ESTADOS_ORDEN.find(e => e.value === estado)
    return (
      <Badge 
        variant="outline" 
        className={`${estadoInfo?.color} text-white border-0`}
      >
        {estadoInfo?.label || estado}
      </Badge>
    )
  }

  const getPrioridadBadge = (prioridad: string) => {
    const prioridadInfo = PRIORIDADES_ORDEN.find(p => p.value === prioridad)
    return (
      <Badge 
        variant="outline" 
        className={`${prioridadInfo?.color} text-white border-0 text-xs`}
      >
        {prioridadInfo?.label || prioridad}
      </Badge>
    )
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Resumen del servicio técnico</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-20 mb-1" />
                <Skeleton className="h-3 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  const gananciaNeta = (data?.ingresosMes || 0) - (data?.gastosMes || 0)
  const margenGanancia = data?.ingresosMes ? (gananciaNeta / data.ingresosMes) * 100 : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Resumen general del servicio técnico</p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Órdenes Activas</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data?.ordenesActivas || 0}</div>
            <p className="text-xs text-muted-foreground">
              {data?.ordenesUrgentes || 0} urgentes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completadas (mes)</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data?.ordenesCompletadas || 0}</div>
            <p className="text-xs text-muted-foreground">
              Este mes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingresos (mes)</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(data?.ingresosMes || 0)}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              {gananciaNeta >= 0 ? (
                <>
                  <TrendingUp className="h-3 w-3 text-green-500" />
                  <span className="text-green-500">+{formatCurrency(gananciaNeta)}</span>
                </>
              ) : (
                <>
                  <TrendingDown className="h-3 w-3 text-red-500" />
                  <span className="text-red-500">{formatCurrency(gananciaNeta)}</span>
                </>
              )}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Facturas Pendientes</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data?.facturasPendientes || 0}</div>
            <p className="text-xs text-muted-foreground">
              Por cobrar
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Secondary Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Clientes Registrados</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data?.clientesTotal || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Órdenes Pendientes</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data?.ordenesPendientes || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Margen de Ganancia</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{margenGanancia.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              Gastos: {formatCurrency(data?.gastosMes || 0)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Ingresos vs Gastos Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Ingresos vs Gastos</CardTitle>
            <CardDescription>Últimos 6 meses</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.ingresosVsGastos || []}>
                  <XAxis dataKey="mes" fontSize={12} />
                  <YAxis fontSize={12} tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="ingresos" fill="#22c55e" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="gastos" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Órdenes por Estado Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Órdenes por Estado</CardTitle>
            <CardDescription>Distribución actual</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={pieChartConfig} className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data?.ordenesPorEstado || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="cantidad"
                    nameKey="estado"
                    label={({ estado, cantidad }) => `${getEstadoOrdenLabel(estado as any)}: ${cantidad}`}
                    labelLine={false}
                  >
                    {data?.ordenesPorEstado?.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Órdenes Recientes</CardTitle>
            <CardDescription>Últimas órdenes de servicio ingresadas</CardDescription>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/ordenes">
              Ver todas <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {data?.ordenesRecientes && data.ordenesRecientes.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nº Orden</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Equipo</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Prioridad</TableHead>
                  <TableHead>Fecha</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.ordenesRecientes.map((orden) => (
                  <TableRow key={orden.id}>
                    <TableCell className="font-medium">{orden.numeroOrden}</TableCell>
                    <TableCell>{orden.cliente.nombre} {orden.cliente.apellido}</TableCell>
                    <TableCell>
                      {orden.equipoTipo && orden.equipoMarca 
                        ? `${orden.equipoTipo} ${orden.equipoMarca}` 
                        : orden.equipoTipo || '-'}
                    </TableCell>
                    <TableCell>{getEstadoBadge(orden.estado)}</TableCell>
                    <TableCell>{getPrioridadBadge(orden.prioridad)}</TableCell>
                    <TableCell>{formatDate(orden.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <ClipboardList className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No hay órdenes registradas</p>
              <Button asChild className="mt-4">
                <Link href="/ordenes">Crear primera orden</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-4">
        <Button asChild variant="outline" className="h-20 flex-col gap-2">
          <Link href="/clientes">
            <Users className="h-5 w-5" />
            <span>Nuevo Cliente</span>
          </Link>
        </Button>
        <Button asChild variant="outline" className="h-20 flex-col gap-2">
          <Link href="/ordenes">
            <ClipboardList className="h-5 w-5" />
            <span>Nueva Orden</span>
          </Link>
        </Button>
        <Button asChild variant="outline" className="h-20 flex-col gap-2">
          <Link href="/facturacion">
            <FileText className="h-5 w-5" />
            <span>Nueva Factura</span>
          </Link>
        </Button>
        <Button asChild variant="outline" className="h-20 flex-col gap-2">
          <Link href="/inventario">
            <Package className="h-5 w-5" />
            <span>Ver Inventario</span>
          </Link>
        </Button>
      </div>
    </div>
  )
}
