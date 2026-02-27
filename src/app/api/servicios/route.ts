import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Listar servicios
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get('search') || ''
    const categoria = searchParams.get('categoria') || ''
    const soloActivos = searchParams.get('activos') === 'true'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const skip = (page - 1) * limit

    const where: Record<string, unknown> = {}

    if (search) {
      where.OR = [
        { codigo: { contains: search } },
        { nombre: { contains: search } },
        { descripcion: { contains: search } },
      ]
    }

    if (categoria) {
      where.categoria = categoria
    }

    if (soloActivos) {
      where.activo = true
    }

    const [servicios, total] = await Promise.all([
      db.servicio.findMany({
        where,
        orderBy: { nombre: 'asc' },
        skip,
        take: limit,
      }),
      db.servicio.count({ where }),
    ])

    return NextResponse.json({
      success: true,
      data: servicios,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error al obtener servicios:', error)
    return NextResponse.json(
      { success: false, error: 'Error al obtener servicios' },
      { status: 500 }
    )
  }
}

// POST - Crear nuevo servicio
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      codigo,
      nombre,
      descripcion,
      categoria,
      precio,
      tiempoEstimado,
      activo,
      notas,
    } = body

    if (!codigo || !nombre || precio === undefined) {
      return NextResponse.json(
        { success: false, error: 'Código, nombre y precio son requeridos' },
        { status: 400 }
      )
    }

    // Verificar si ya existe el código
    const existingServicio = await db.servicio.findUnique({
      where: { codigo },
    })

    if (existingServicio) {
      return NextResponse.json(
        { success: false, error: 'Ya existe un servicio con ese código' },
        { status: 400 }
      )
    }

    const servicio = await db.servicio.create({
      data: {
        codigo,
        nombre,
        descripcion: descripcion || null,
        categoria: categoria || null,
        precio: parseFloat(precio) || 0,
        tiempoEstimado: tiempoEstimado ? parseFloat(tiempoEstimado) : null,
        activo: activo !== undefined ? activo : true,
        notas: notas || null,
      },
    })

    return NextResponse.json({
      success: true,
      data: servicio,
      message: 'Servicio creado exitosamente',
    })
  } catch (error) {
    console.error('Error al crear servicio:', error)
    return NextResponse.json(
      { success: false, error: 'Error al crear servicio' },
      { status: 500 }
    )
  }
}
