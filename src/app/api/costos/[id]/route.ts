import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Obtener costo por ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const costo = await db.costoOrden.findUnique({
      where: { id },
      include: {
        orden: {
          select: {
            id: true,
            numeroOrden: true,
          },
        },
      },
    })

    if (!costo) {
      return NextResponse.json(
        { success: false, error: 'Costo no encontrado' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: costo,
    })
  } catch (error) {
    console.error('Error al obtener costo:', error)
    return NextResponse.json(
      { success: false, error: 'Error al obtener costo' },
      { status: 500 }
    )
  }
}

// PUT - Actualizar costo
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { concepto, tipo, cantidad, precioUnitario, notas } = body

    const existingCosto = await db.costoOrden.findUnique({
      where: { id },
    })

    if (!existingCosto) {
      return NextResponse.json(
        { success: false, error: 'Costo no encontrado' },
        { status: 404 }
      )
    }

    const cantidadValue = cantidad ?? existingCosto.cantidad
    const precioValue = precioUnitario ?? existingCosto.precioUnitario
    const subtotal = cantidadValue * precioValue

    const costo = await db.costoOrden.update({
      where: { id },
      data: {
        concepto: concepto || existingCosto.concepto,
        tipo: tipo || existingCosto.tipo,
        cantidad: cantidadValue,
        precioUnitario: precioValue,
        subtotal,
        notas: notas ?? null,
      },
    })

    // Actualizar totalCostos de la orden
    const costosOrden = await db.costoOrden.findMany({
      where: { ordenId: existingCosto.ordenId },
      select: { subtotal: true },
    })

    const totalCostos = costosOrden.reduce((sum, c) => sum + c.subtotal, 0)

    await db.ordenServicio.update({
      where: { id: existingCosto.ordenId },
      data: { totalCostos },
    })

    return NextResponse.json({
      success: true,
      data: costo,
      message: 'Costo actualizado exitosamente',
    })
  } catch (error) {
    console.error('Error al actualizar costo:', error)
    return NextResponse.json(
      { success: false, error: 'Error al actualizar costo' },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar costo
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const costo = await db.costoOrden.findUnique({
      where: { id },
    })

    if (!costo) {
      return NextResponse.json(
        { success: false, error: 'Costo no encontrado' },
        { status: 404 }
      )
    }

    await db.costoOrden.delete({
      where: { id },
    })

    // Actualizar totalCostos de la orden
    const costosOrden = await db.costoOrden.findMany({
      where: { ordenId: costo.ordenId },
      select: { subtotal: true },
    })

    const totalCostos = costosOrden.reduce((sum, c) => sum + c.subtotal, 0)

    await db.ordenServicio.update({
      where: { id: costo.ordenId },
      data: { totalCostos },
    })

    return NextResponse.json({
      success: true,
      message: 'Costo eliminado exitosamente',
    })
  } catch (error) {
    console.error('Error al eliminar costo:', error)
    return NextResponse.json(
      { success: false, error: 'Error al eliminar costo' },
      { status: 500 }
    )
  }
}
