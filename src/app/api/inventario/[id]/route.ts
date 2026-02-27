import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Obtener item por ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const item = await db.inventario.findUnique({
      where: { id },
    })

    if (!item) {
      return NextResponse.json(
        { success: false, error: 'Item no encontrado' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: item,
    })
  } catch (error) {
    console.error('Error al obtener item:', error)
    return NextResponse.json(
      { success: false, error: 'Error al obtener item' },
      { status: 500 }
    )
  }
}

// PUT - Actualizar item
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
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

    const existingItem = await db.inventario.findUnique({
      where: { id },
    })

    if (!existingItem) {
      return NextResponse.json(
        { success: false, error: 'Item no encontrado' },
        { status: 404 }
      )
    }

    // Verificar si el código ya existe en otro item
    if (codigo && codigo !== existingItem.codigo) {
      const duplicate = await db.inventario.findUnique({
        where: { codigo },
      })

      if (duplicate) {
        return NextResponse.json(
          { success: false, error: 'Ya existe un item con ese código' },
          { status: 400 }
        )
      }
    }

    const item = await db.inventario.update({
      where: { id },
      data: {
        codigo: codigo || existingItem.codigo,
        nombre: nombre || existingItem.nombre,
        descripcion: descripcion ?? null,
        categoria: categoria ?? null,
        cantidad: cantidad ?? existingItem.cantidad,
        precioCompra: precioCompra ?? existingItem.precioCompra,
        precioVenta: precioVenta ?? existingItem.precioVenta,
        stockMinimo: stockMinimo ?? existingItem.stockMinimo,
        ubicacion: ubicacion ?? null,
      },
    })

    return NextResponse.json({
      success: true,
      data: item,
      message: 'Item actualizado exitosamente',
    })
  } catch (error) {
    console.error('Error al actualizar item:', error)
    return NextResponse.json(
      { success: false, error: 'Error al actualizar item' },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar item
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const item = await db.inventario.findUnique({
      where: { id },
    })

    if (!item) {
      return NextResponse.json(
        { success: false, error: 'Item no encontrado' },
        { status: 404 }
      )
    }

    await db.inventario.delete({
      where: { id },
    })

    return NextResponse.json({
      success: true,
      message: 'Item eliminado exitosamente',
    })
  } catch (error) {
    console.error('Error al eliminar item:', error)
    return NextResponse.json(
      { success: false, error: 'Error al eliminar item' },
      { status: 500 }
    )
  }
}
