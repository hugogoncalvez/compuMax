import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Obtener orden por ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const orden = await db.ordenServicio.findUnique({
      where: { id },
      include: {
        cliente: true,
        costos: {
          orderBy: { createdAt: 'desc' },
        },
        facturas: {
          orderBy: { createdAt: 'desc' },
        },
        historialEstados: {
          orderBy: { fecha: 'desc' },
        },
      },
    })

    if (!orden) {
      return NextResponse.json(
        { success: false, error: 'Orden no encontrada' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: orden,
    })
  } catch (error) {
    console.error('Error al obtener orden:', error)
    return NextResponse.json(
      { success: false, error: 'Error al obtener orden' },
      { status: 500 }
    )
  }
}

// PUT - Actualizar orden
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const {
      clienteId,
      equipoTipo,
      equipoMarca,
      equipoModelo,
      equipoSerial,
      problemaReportado,
      diagnostico,
      solucion,
      estado,
      prioridad,
      fechaEstimada,
      fechaEntrega,
      tecnicoAsignado,
      notas,
    } = body

    const existingOrden = await db.ordenServicio.findUnique({
      where: { id },
    })

    if (!existingOrden) {
      return NextResponse.json(
        { success: false, error: 'Orden no encontrada' },
        { status: 404 }
      )
    }

    const estadoAnterior = existingOrden.estado

    const orden = await db.ordenServicio.update({
      where: { id },
      data: {
        clienteId: clienteId || existingOrden.clienteId,
        equipoTipo: equipoTipo ?? null,
        equipoMarca: equipoMarca ?? null,
        equipoModelo: equipoModelo ?? null,
        equipoSerial: equipoSerial ?? null,
        problemaReportado: problemaReportado ?? null,
        diagnostico: diagnostico ?? null,
        solucion: solucion ?? null,
        estado: estado || existingOrden.estado,
        prioridad: prioridad || existingOrden.prioridad,
        fechaEstimada: fechaEstimada ? new Date(fechaEstimada) : null,
        fechaEntrega: fechaEntrega ? new Date(fechaEntrega) : null,
        tecnicoAsignado: tecnicoAsignado ?? null,
        notas: notas ?? null,
      },
      include: {
        cliente: true,
        costos: true,
      },
    })

    // Si cambió el estado, registrar en historial
    if (estado && estado !== estadoAnterior) {
      await db.historialEstado.create({
        data: {
          ordenId: orden.id,
          estadoAnterior,
          estadoNuevo: estado,
          notas: `Cambio de estado: ${estadoAnterior} → ${estado}`,
        },
      })
    }

    return NextResponse.json({
      success: true,
      data: orden,
      message: 'Orden actualizada exitosamente',
    })
  } catch (error) {
    console.error('Error al actualizar orden:', error)
    return NextResponse.json(
      { success: false, error: 'Error al actualizar orden' },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar orden
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const orden = await db.ordenServicio.findUnique({
      where: { id },
      include: {
        _count: {
          select: { facturas: true },
        },
      },
    })

    if (!orden) {
      return NextResponse.json(
        { success: false, error: 'Orden no encontrada' },
        { status: 404 }
      )
    }

    if (orden._count.facturas > 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'No se puede eliminar la orden porque tiene facturas asociadas' 
        },
        { status: 400 }
      )
    }

    // Eliminar costos asociados primero
    await db.costoOrden.deleteMany({
      where: { ordenId: id },
    })

    // Eliminar historial de estados
    await db.historialEstado.deleteMany({
      where: { ordenId: id },
    })

    // Eliminar la orden
    await db.ordenServicio.delete({
      where: { id },
    })

    return NextResponse.json({
      success: true,
      message: 'Orden eliminada exitosamente',
    })
  } catch (error) {
    console.error('Error al eliminar orden:', error)
    return NextResponse.json(
      { success: false, error: 'Error al eliminar orden' },
      { status: 500 }
    )
  }
}
