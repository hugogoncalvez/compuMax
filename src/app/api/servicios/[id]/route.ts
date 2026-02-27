import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Obtener servicio por ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const servicio = await db.servicio.findUnique({
      where: { id },
    })

    if (!servicio) {
      return NextResponse.json(
        { success: false, error: 'Servicio no encontrado' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: servicio,
    })
  } catch (error) {
    console.error('Error al obtener servicio:', error)
    return NextResponse.json(
      { success: false, error: 'Error al obtener servicio' },
      { status: 500 }
    )
  }
}

// PUT - Actualizar servicio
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
      precio,
      tiempoEstimado,
      activo,
      notas,
    } = body

    const existingServicio = await db.servicio.findUnique({
      where: { id },
    })

    if (!existingServicio) {
      return NextResponse.json(
        { success: false, error: 'Servicio no encontrado' },
        { status: 404 }
      )
    }

    // Verificar si el código ya existe en otro servicio
    if (codigo && codigo !== existingServicio.codigo) {
      const duplicateCodigo = await db.servicio.findUnique({
        where: { codigo },
      })

      if (duplicateCodigo) {
        return NextResponse.json(
          { success: false, error: 'Ya existe un servicio con ese código' },
          { status: 400 }
        )
      }
    }

    const servicio = await db.servicio.update({
      where: { id },
      data: {
        codigo: codigo || existingServicio.codigo,
        nombre: nombre || existingServicio.nombre,
        descripcion: descripcion ?? existingServicio.descripcion,
        categoria: categoria ?? existingServicio.categoria,
        precio: precio !== undefined ? parseFloat(precio) : existingServicio.precio,
        tiempoEstimado: tiempoEstimado !== undefined ? (tiempoEstimado ? parseFloat(tiempoEstimado) : null) : existingServicio.tiempoEstimado,
        activo: activo !== undefined ? activo : existingServicio.activo,
        notas: notas ?? existingServicio.notas,
      },
    })

    return NextResponse.json({
      success: true,
      data: servicio,
      message: 'Servicio actualizado exitosamente',
    })
  } catch (error) {
    console.error('Error al actualizar servicio:', error)
    return NextResponse.json(
      { success: false, error: 'Error al actualizar servicio' },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar servicio
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const servicio = await db.servicio.findUnique({
      where: { id },
    })

    if (!servicio) {
      return NextResponse.json(
        { success: false, error: 'Servicio no encontrado' },
        { status: 404 }
      )
    }

    await db.servicio.delete({
      where: { id },
    })

    return NextResponse.json({
      success: true,
      message: 'Servicio eliminado exitosamente',
    })
  } catch (error) {
    console.error('Error al eliminar servicio:', error)
    return NextResponse.json(
      { success: false, error: 'Error al eliminar servicio' },
      { status: 500 }
    )
  }
}
