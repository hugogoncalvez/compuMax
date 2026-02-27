import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Listar inventario
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get('search') || ''
    const categoria = searchParams.get('categoria') || ''
    const stockBajo = searchParams.get('stockBajo') === 'true'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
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

    if (stockBajo) {
      // SQLite no soporta comparaciones entre columnas directamente
      // Por lo tanto, obtenemos todos y filtramos
      const items = await db.inventario.findMany({
        orderBy: { nombre: 'asc' },
      })
      
      const filteredItems = items.filter(item => item.cantidad <= item.stockMinimo)
      const total = filteredItems.length
      const paginatedItems = filteredItems.slice(skip, skip + limit)

      return NextResponse.json({
        success: true,
        data: paginatedItems,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      })
    }

    const [items, total] = await Promise.all([
      db.inventario.findMany({
        where,
        orderBy: { nombre: 'asc' },
        skip,
        take: limit,
      }),
      db.inventario.count({ where }),
    ])

    return NextResponse.json({
      success: true,
      data: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error al obtener inventario:', error)
    return NextResponse.json(
      { success: false, error: 'Error al obtener inventario' },
      { status: 500 }
    )
  }
}

// POST - Crear item de inventario
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      codigo,
      nombre,
      descripcion,
      categoria,
      cantidad,
      precioCompra,
      precioVenta,
      stockMinimo,
      ubicacion,
    } = body

    if (!codigo || !nombre) {
      return NextResponse.json(
        { success: false, error: 'Código y nombre son requeridos' },
        { status: 400 }
      )
    }

    // Verificar si ya existe el código
    const existingItem = await db.inventario.findUnique({
      where: { codigo },
    })

    if (existingItem) {
      return NextResponse.json(
        { success: false, error: 'Ya existe un item con ese código' },
        { status: 400 }
      )
    }

    const item = await db.inventario.create({
      data: {
        codigo,
        nombre,
        descripcion: descripcion || null,
        categoria: categoria || null,
        cantidad: cantidad || 0,
        precioCompra: precioCompra || 0,
        precioVenta: precioVenta || 0,
        stockMinimo: stockMinimo || 0,
        ubicacion: ubicacion || null,
      },
    })

    return NextResponse.json({
      success: true,
      data: item,
      message: 'Item de inventario creado exitosamente',
    })
  } catch (error) {
    console.error('Error al crear item de inventario:', error)
    return NextResponse.json(
      { success: false, error: 'Error al crear item de inventario' },
      { status: 500 }
    )
  }
}
