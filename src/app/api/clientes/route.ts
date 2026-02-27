import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Listar todos los clientes
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get('search') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit

    const where = search
      ? {
          OR: [
            { nombre: { contains: search } },
            { apellido: { contains: search } },
            { email: { contains: search } },
            { dniCuit: { contains: search } },
          ],
        }
      : {}

    const [clientes, total] = await Promise.all([
      db.cliente.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          _count: {
            select: { ordenes: true, facturas: true },
          },
        },
      }),
      db.cliente.count({ where }),
    ])

    return NextResponse.json({
      success: true,
      data: clientes,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error al obtener clientes:', error)
    return NextResponse.json(
      { success: false, error: 'Error al obtener clientes' },
      { status: 500 }
    )
  }
}

// POST - Crear nuevo cliente
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { nombre, apellido, email, telefono, direccion, dniCuit, notas } = body

    if (!nombre || !apellido) {
      return NextResponse.json(
        { success: false, error: 'Nombre y apellido son requeridos' },
        { status: 400 }
      )
    }

    // Verificar si ya existe un cliente con el mismo email o DNI/CUIT
    if (email || dniCuit) {
      const existingCliente = await db.cliente.findFirst({
        where: {
          OR: [
            ...(email ? [{ email }] : []),
            ...(dniCuit ? [{ dniCuit }] : []),
          ],
        },
      })

      if (existingCliente) {
        return NextResponse.json(
          { success: false, error: 'Ya existe un cliente con ese email o DNI/CUIT' },
          { status: 400 }
        )
      }
    }

    const cliente = await db.cliente.create({
      data: {
        nombre,
        apellido,
        email: email || null,
        telefono: telefono || null,
        direccion: direccion || null,
        dniCuit: dniCuit || null,
        notas: notas || null,
      },
    })

    return NextResponse.json({
      success: true,
      data: cliente,
      message: 'Cliente creado exitosamente',
    })
  } catch (error) {
    console.error('Error al crear cliente:', error)
    return NextResponse.json(
      { success: false, error: 'Error al crear cliente' },
      { status: 500 }
    )
  }
}
