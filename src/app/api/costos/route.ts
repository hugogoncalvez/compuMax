import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Listar costos (filtrados por orden)
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const ordenId = searchParams.get('ordenId')

    if (!ordenId) {
      return NextResponse.json(
        { success: false, error: 'Se requiere el ID de la orden' },
        { status: 400 }
      )
    }

    const costos = await db.costoOrden.findMany({
      where: { ordenId },
      orderBy: { createdAt: 'desc' },
    })

    const total = costos.reduce((sum, costo) => sum + costo.subtotal, 0)

    return NextResponse.json({
      success: true,
      data: costos,
      total,
    })
  } catch (error) {
    console.error('Error al obtener costos:', error)
    return NextResponse.json(
      { success: false, error: 'Error al obtener costos' },
      { status: 500 }
    )
  }
}

// POST - Crear nuevo costo
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { ordenId, concepto, tipo, cantidad, precioUnitario, notas } = body

    if (!ordenId || !concepto || !tipo || cantidad === undefined || precioUnitario === undefined) {
      return NextResponse.json(
        { success: false, error: 'Faltan campos requeridos' },
        { status: 400 }
      )
    }

    const subtotal = cantidad * precioUnitario

    const costo = await db.costoOrden.create({
      data: {
        ordenId,
        concepto,
        tipo,
        cantidad,
        precioUnitario,
        subtotal,
        notas: notas || null,
      },
    })

    // Actualizar totalCostos de la orden
    const costosOrden = await db.costoOrden.findMany({
      where: { ordenId },
      select: { subtotal: true },
    })

    const totalCostos = costosOrden.reduce((sum, c) => sum + c.subtotal, 0)

    await db.ordenServicio.update({
      where: { id: ordenId },
      data: { totalCostos },
    })

    return NextResponse.json({
      success: true,
      data: costo,
      message: 'Costo agregado exitosamente',
    })
  } catch (error) {
    console.error('Error al crear costo:', error)
    return NextResponse.json(
      { success: false, error: 'Error al crear costo' },
      { status: 500 }
    )
  }
}
