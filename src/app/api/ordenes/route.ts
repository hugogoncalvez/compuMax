import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Función para generar número de orden
async function generarNumeroOrden(): Promise<string> {
  const year = new Date().getFullYear()
  const ultimoOrden = await db.ordenServicio.findFirst({
    where: {
      numeroOrden: {
        startsWith: `OS-${year}-`,
      },
    },
    orderBy: { numeroOrden: 'desc' },
  })

  let siguienteNumero = 1
  if (ultimoOrden) {
    const partes = ultimoOrden.numeroOrden.split('-')
    siguienteNumero = parseInt(partes[2]) + 1
  }

  return `OS-${year}-${siguienteNumero.toString().padStart(4, '0')}`
}

// GET - Listar todas las órdenes
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get('search') || ''
    const estado = searchParams.get('estado') || ''
    const prioridad = searchParams.get('prioridad') || ''
    const clienteId = searchParams.get('clienteId') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit

    const where: Record<string, unknown> = {}

    if (search) {
      where.OR = [
        { numeroOrden: { contains: search } },
        { problemaReportado: { contains: search } },
        { diagnostico: { contains: search } },
        { cliente: { nombre: { contains: search } } },
        { cliente: { apellido: { contains: search } } },
      ]
    }

    if (estado) {
      where.estado = estado
    }

    if (prioridad) {
      where.prioridad = prioridad
    }

    if (clienteId) {
      where.clienteId = clienteId
    }

    const [ordenes, total] = await Promise.all([
      db.ordenServicio.findMany({
        where,
        orderBy: [
          { prioridad: 'desc' },
          { createdAt: 'desc' },
        ],
        skip,
        take: limit,
        include: {
          cliente: {
            select: {
              id: true,
              nombre: true,
              apellido: true,
              email: true,
              telefono: true,
            },
          },
          _count: {
            select: { costos: true, facturas: true },
          },
        },
      }),
      db.ordenServicio.count({ where }),
    ])

    return NextResponse.json({
      success: true,
      data: ordenes,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error al obtener órdenes:', error)
    return NextResponse.json(
      { success: false, error: 'Error al obtener órdenes' },
      { status: 500 }
    )
  }
}

// POST - Crear nueva orden
export async function POST(request: NextRequest) {
  try {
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
      tecnicoAsignado,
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

    const numeroOrden = await generarNumeroOrden()

    const orden = await db.ordenServicio.create({
      data: {
        numeroOrden,
        clienteId,
        equipoTipo: equipoTipo || null,
        equipoMarca: equipoMarca || null,
        equipoModelo: equipoModelo || null,
        equipoSerial: equipoSerial || null,
        problemaReportado: problemaReportado || null,
        diagnostico: diagnostico || null,
        solucion: solucion || null,
        estado: estado || 'PENDIENTE',
        prioridad: prioridad || 'MEDIA',
        fechaEstimada: fechaEstimada ? new Date(fechaEstimada) : null,
        tecnicoAsignado: tecnicoAsignado || null,
        notas: notas || null,
      },
      include: {
        cliente: true,
      },
    })

    // Crear registro en historial de estados
    await db.historialEstado.create({
      data: {
        ordenId: orden.id,
        estadoAnterior: null,
        estadoNuevo: orden.estado,
        notas: 'Orden creada',
      },
    })

    return NextResponse.json({
      success: true,
      data: orden,
      message: 'Orden de servicio creada exitosamente',
    })
  } catch (error) {
    console.error('Error al crear orden:', error)
    return NextResponse.json(
      { success: false, error: 'Error al crear orden' },
      { status: 500 }
    )
  }
}
