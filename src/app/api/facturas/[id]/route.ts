import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Obtener factura por ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const factura = await db.factura.findUnique({
      where: { id },
      include: {
        cliente: true,
        orden: {
          include: {
            costos: true,
          },
        },
      },
    })

    if (!factura) {
      return NextResponse.json(
        { success: false, error: 'Factura no encontrada' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: factura,
    })
  } catch (error) {
    console.error('Error al obtener factura:', error)
    return NextResponse.json(
      { success: false, error: 'Error al obtener factura' },
      { status: 500 }
    )
  }
}

// PUT - Actualizar factura
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const {
      fechaVencimiento,
      subtotal,
      iva,
      estado,
      metodoPago,
      notas,
    } = body

    const existingFactura = await db.factura.findUnique({
      where: { id },
    })

    if (!existingFactura) {
      return NextResponse.json(
        { success: false, error: 'Factura no encontrada' },
        { status: 404 }
      )
    }

    const subtotalValue = subtotal ?? existingFactura.subtotal
    const ivaValue = iva ?? existingFactura.iva
    const total = subtotalValue + ivaValue

    const factura = await db.factura.update({
      where: { id },
      data: {
        fechaVencimiento: fechaVencimiento ? new Date(fechaVencimiento) : null,
        subtotal: subtotalValue,
        iva: ivaValue,
        total,
        estado: estado || existingFactura.estado,
        metodoPago: metodoPago ?? null,
        notas: notas ?? null,
      },
      include: {
        cliente: true,
        orden: true,
      },
    })

    // Actualizar totalFacturado de la orden si existe
    if (existingFactura.ordenId) {
      const facturasOrden = await db.factura.findMany({
        where: { ordenId: existingFactura.ordenId },
        select: { total: true },
      })

      const totalFacturado = facturasOrden.reduce((sum, f) => sum + f.total, 0)

      await db.ordenServicio.update({
        where: { id: existingFactura.ordenId },
        data: { totalFacturado },
      })
    }

    return NextResponse.json({
      success: true,
      data: factura,
      message: 'Factura actualizada exitosamente',
    })
  } catch (error) {
    console.error('Error al actualizar factura:', error)
    return NextResponse.json(
      { success: false, error: 'Error al actualizar factura' },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar factura
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const factura = await db.factura.findUnique({
      where: { id },
    })

    if (!factura) {
      return NextResponse.json(
        { success: false, error: 'Factura no encontrada' },
        { status: 404 }
      )
    }

    await db.factura.delete({
      where: { id },
    })

    // Actualizar totalFacturado de la orden si existe
    if (factura.ordenId) {
      const facturasOrden = await db.factura.findMany({
        where: { ordenId: factura.ordenId },
        select: { total: true },
      })

      const totalFacturado = facturasOrden.reduce((sum, f) => sum + f.total, 0)

      await db.ordenServicio.update({
        where: { id: factura.ordenId },
        data: { totalFacturado },
      })
    }

    return NextResponse.json({
      success: true,
      message: 'Factura eliminada exitosamente',
    })
  } catch (error) {
    console.error('Error al eliminar factura:', error)
    return NextResponse.json(
      { success: false, error: 'Error al eliminar factura' },
      { status: 500 }
    )
  }
}
