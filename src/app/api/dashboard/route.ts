import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const now = new Date()
    const inicioMes = new Date(now.getFullYear(), now.getMonth(), 1)
    const finMes = new Date(now.getFullYear(), now.getMonth() + 1, 0)

    // Órdenes activas (no completadas ni entregadas)
    const ordenesActivas = await db.ordenServicio.count({
      where: {
        estado: {
          in: ['PENDIENTE', 'EN_PROCESO', 'ESPERANDO_REPUESTOS'],
        },
      },
    })

    // Órdenes completadas este mes
    const ordenesCompletadas = await db.ordenServicio.count({
      where: {
        estado: 'COMPLETADO',
        updatedAt: {
          gte: inicioMes,
          lte: finMes,
        },
      },
    })

    // Órdenes pendientes
    const ordenesPendientes = await db.ordenServicio.count({
      where: {
        estado: 'PENDIENTE',
      },
    })

    // Órdenes urgentes
    const ordenesUrgentes = await db.ordenServicio.count({
      where: {
        prioridad: 'URGENTE',
        estado: {
          in: ['PENDIENTE', 'EN_PROCESO', 'ESPERANDO_REPUESTOS'],
        },
      },
    })

    // Ingresos del mes (facturas pagadas)
    const facturasPagadas = await db.factura.findMany({
      where: {
        estado: 'PAGADA',
        updatedAt: {
          gte: inicioMes,
          lte: finMes,
        },
      },
      select: {
        total: true,
      },
    })

    const ingresosMes = facturasPagadas.reduce((sum, f) => sum + f.total, 0)

    // Gastos del mes (costos de órdenes)
    const costosMes = await db.costoOrden.findMany({
      where: {
        createdAt: {
          gte: inicioMes,
          lte: finMes,
        },
      },
      select: {
        subtotal: true,
      },
    })

    const gastosMes = costosMes.reduce((sum, c) => sum + c.subtotal, 0)

    // Facturas pendientes
    const facturasPendientes = await db.factura.count({
      where: {
        estado: 'PENDIENTE',
      },
    })

    // Total de clientes
    const clientesTotal = await db.cliente.count()

    // Órdenes por estado
    const ordenesPorEstadoRaw = await db.ordenServicio.groupBy({
      by: ['estado'],
      _count: {
        estado: true,
      },
    })

    const ordenesPorEstado = ordenesPorEstadoRaw.map((item) => ({
      estado: item.estado,
      cantidad: item._count.estado,
    }))

    // Órdenes recientes
    const ordenesRecientes = await db.ordenServicio.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        cliente: {
          select: {
            nombre: true,
            apellido: true,
          },
        },
      },
    })

    // Ingresos vs Gastos por mes (últimos 6 meses)
    const ingresosVsGastos = []
    for (let i = 5; i >= 0; i--) {
      const fechaInicio = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const fechaFin = new Date(now.getFullYear(), now.getMonth() - i + 1, 0)

      const facturasMes = await db.factura.findMany({
        where: {
          estado: 'PAGADA',
          updatedAt: {
            gte: fechaInicio,
            lte: fechaFin,
          },
        },
        select: { total: true },
      })

      const costosMesGroup = await db.costoOrden.findMany({
        where: {
          createdAt: {
            gte: fechaInicio,
            lte: fechaFin,
          },
        },
        select: { subtotal: true },
      })

      const nombreMes = fechaInicio.toLocaleString('es-ES', { month: 'short' })

      ingresosVsGastos.push({
        mes: nombreMes.charAt(0).toUpperCase() + nombreMes.slice(1),
        ingresos: facturasMes.reduce((sum, f) => sum + f.total, 0),
        gastos: costosMesGroup.reduce((sum, c) => sum + c.subtotal, 0),
      })
    }

    return NextResponse.json({
      success: true,
      data: {
        ordenesActivas,
        ordenesCompletadas,
        ordenesPendientes,
        ordenesUrgentes,
        ingresosMes,
        gastosMes,
        facturasPendientes,
        clientesTotal,
        ordenesPorEstado,
        ordenesRecientes,
        ingresosVsGastos,
      },
    })
  } catch (error) {
    console.error('Error al obtener estadísticas:', error)
    return NextResponse.json(
      { success: false, error: 'Error al obtener estadísticas' },
      { status: 500 }
    )
  }
}
