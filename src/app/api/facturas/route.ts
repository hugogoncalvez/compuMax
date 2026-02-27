import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Función para generar número de factura
async function generarNumeroFactura(): Promise<string> {
  const year = new Date().getFullYear()
  const ultimaFactura = await db.factura.findFirst({
    where: {
      numero: {
        startsWith: `FAC-${year}-`,
      },
    },
    orderBy: { numero: 'desc' },
  })

  let siguienteNumero = 1
  if (ultimaFactura) {
    const partes = ultimaFactura.numero.split('-')
    siguienteNumero = parseInt(partes[2]) + 1
  }

  return `FAC-${year}-${siguienteNumero.toString().padStart(4, '0')}`
}

// GET - Listar todas las facturas
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get('search') || ''
    const estado = searchParams.get('estado') || ''
    const clienteId = searchParams.get('clienteId') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit

    const where: Record<string, unknown> = {}

    if (search) {
      where.OR = [
        { numero: { contains: search } },
        { cliente: { nombre: { contains: search } } },
        { cliente: { apellido: { contains: search } } },
      ]
    }

    if (estado) {
      where.estado = estado
    }

    if (clienteId) {
      where.clienteId = clienteId
    }

    const [facturas, total] = await Promise.all([
      db.factura.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          cliente: {
            select: {
              id: true,
              nombre: true,
              apellido: true,
              email: true,
            },
          },
          orden: {
            select: {
              id: true,
              numeroOrden: true,
            },
          },
        },
      }),
      db.factura.count({ where }),
    ])

    return NextResponse.json({
      success: true,
      data: facturas,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error al obtener facturas:', error)
    return NextResponse.json(
      { success: false, error: 'Error al obtener facturas' },
      { status: 500 }
    )
  }
}

// POST - Crear nueva factura
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      ordenId,
      clienteId,
      fechaVencimiento,
      subtotal,
      iva,
      metodoPago,
      notas,
    } = body

    if (!clienteId) {
      return NextResponse.json(
        { success: false, error: 'El cliente es requerido' },
        { status: 400 }
      )
    }

    const cliente = await db.cliente.findUnique({
      where: { id: clienteId },
    })

    if (!cliente) {
      return NextResponse.json(
        { success: false, error: 'Cliente no encontrado' },
        { status: 404 }
      )
    }

    const numero = await generarNumeroFactura()
    const subtotalValue = subtotal || 0
    const ivaValue = iva || 0
    const total = subtotalValue + ivaValue

    const factura = await db.factura.create({
      data: {
        numero,
        ordenId: ordenId || null,
        clienteId,
        fechaVencimiento: fechaVencimiento ? new Date(fechaVencimiento) : null,
        subtotal: subtotalValue,
        iva: ivaValue,
        total,
        estado: 'PENDIENTE',
        metodoPago: metodoPago || null,
        notas: notas || null,
      },
      include: {
        cliente: true,
        orden: true,
      },
    })

    // Actualizar totalFacturado de la orden si existe
    if (ordenId) {
      const facturasOrden = await db.factura.findMany({
        where: { ordenId },
        select: { total: true },
      })

      const totalFacturado = facturasOrden.reduce((sum, f) => sum + f.total, 0)

      await db.ordenServicio.update({
        where: { id: ordenId },
        data: { totalFacturado },
      })
    }

    return NextResponse.json({
      success: true,
      data: factura,
      message: 'Factura creada exitosamente',
    })
  } catch (error) {
    console.error('Error al crear factura:', error)
    return NextResponse.json(
      { success: false, error: 'Error al crear factura' },
      { status: 500 }
    )
  }
}
