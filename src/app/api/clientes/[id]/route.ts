import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Obtener cliente por ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const cliente = await db.cliente.findUnique({
      where: { id },
      include: {
        ordenes: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        facturas: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        _count: {
          select: { ordenes: true, facturas: true },
        },
      },
    })

    if (!cliente) {
      return NextResponse.json(
        { success: false, error: 'Cliente no encontrado' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: cliente,
    })
  } catch (error) {
    console.error('Error al obtener cliente:', error)
    return NextResponse.json(
      { success: false, error: 'Error al obtener cliente' },
      { status: 500 }
    )
  }
}

// PUT - Actualizar cliente
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { nombre, apellido, email, telefono, direccion, dniCuit, notas } = body

    const existingCliente = await db.cliente.findUnique({
      where: { id },
    })

    if (!existingCliente) {
      return NextResponse.json(
        { success: false, error: 'Cliente no encontrado' },
        { status: 404 }
      )
    }

    // Verificar duplicados si se cambia email o DNI/CUIT
    if (email || dniCuit) {
      const duplicate = await db.cliente.findFirst({
        where: {
          AND: [
            { id: { not: id } },
            {
              OR: [
                ...(email ? [{ email }] : []),
                ...(dniCuit ? [{ dniCuit }] : []),
              ],
            },
          ],
        },
      })

      if (duplicate) {
        return NextResponse.json(
          { success: false, error: 'Ya existe un cliente con ese email o DNI/CUIT' },
          { status: 400 }
        )
      }
    }

    const cliente = await db.cliente.update({
      where: { id },
      data: {
        nombre: nombre || existingCliente.nombre,
        apellido: apellido || existingCliente.apellido,
        email: email ?? null,
        telefono: telefono ?? null,
        direccion: direccion ?? null,
        dniCuit: dniCuit ?? null,
        notas: notas ?? null,
      },
    })

    return NextResponse.json({
      success: true,
      data: cliente,
      message: 'Cliente actualizado exitosamente',
    })
  } catch (error) {
    console.error('Error al actualizar cliente:', error)
    return NextResponse.json(
      { success: false, error: 'Error al actualizar cliente' },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar cliente
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const cliente = await db.cliente.findUnique({
      where: { id },
      include: {
        _count: {
          select: { ordenes: true, facturas: true },
        },
      },
    })

    if (!cliente) {
      return NextResponse.json(
        { success: false, error: 'Cliente no encontrado' },
        { status: 404 }
      )
    }

    if (cliente._count.ordenes > 0 || cliente._count.facturas > 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'No se puede eliminar el cliente porque tiene órdenes o facturas asociadas' 
        },
        { status: 400 }
      )
    }

    await db.cliente.delete({
      where: { id },
    })

    return NextResponse.json({
      success: true,
      message: 'Cliente eliminado exitosamente',
    })
  } catch (error) {
    console.error('Error al eliminar cliente:', error)
    return NextResponse.json(
      { success: false, error: 'Error al eliminar cliente' },
      { status: 500 }
    )
  }
}
