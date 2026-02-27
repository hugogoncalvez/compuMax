import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// POST - Crear servicios de ejemplo
export async function POST(request: NextRequest) {
  try {
    const serviciosEjemplo = [
      {
        codigo: 'SERV-001',
        nombre: 'Diagnóstico de PC',
        descripcion: 'Revisión completa del equipo, identificación de fallas y presupuesto',
        categoria: 'DIAGNOSTICO',
        precio: 1500,
        tiempoEstimado: 60,
        activo: true,
      },
      {
        codigo: 'SERV-002',
        nombre: 'Formateo e Instalación de Windows',
        descripcion: 'Formateo completo, instalación de Windows 10/11, drivers y software básico',
        categoria: 'INSTALACION',
        precio: 3500,
        tiempoEstimado: 120,
        activo: true,
      },
      {
        codigo: 'SERV-003',
        nombre: 'Limpieza de Virus/Malware',
        descripcion: 'Análisis completo del sistema, eliminación de virus y malware, optimización',
        categoria: 'REPARACION',
        precio: 2500,
        tiempoEstimado: 90,
        activo: true,
      },
      {
        codigo: 'SERV-004',
        nombre: 'Instalación de Software',
        descripcion: 'Instalación de programas específicos (Office, Adobe, antivirus, etc.)',
        categoria: 'INSTALACION',
        precio: 1000,
        tiempoEstimado: 30,
        activo: true,
      },
      {
        codigo: 'SERV-005',
        nombre: 'Mantenimiento Preventivo',
        descripcion: 'Limpieza interna, cambio de pasta térmica, optimización del sistema',
        categoria: 'MANTENIMIENTO',
        precio: 3000,
        tiempoEstimado: 90,
        activo: true,
      },
      {
        codigo: 'SERV-006',
        nombre: 'Recuperación de Datos',
        descripcion: 'Recuperación de archivos eliminados o de discos dañados',
        categoria: 'REPARACION',
        precio: 5000,
        tiempoEstimado: 180,
        activo: true,
      },
      {
        codigo: 'SERV-007',
        nombre: 'Instalación de Red WiFi',
        descripcion: 'Configuración de router, instalación de adaptadores, optimización de señal',
        categoria: 'CONFIGURACION',
        precio: 2000,
        tiempoEstimado: 60,
        activo: true,
      },
      {
        codigo: 'SERV-008',
        nombre: 'Reparación de Notebook',
        descripcion: 'Diagnóstico y reparación de problemas de hardware en notebooks',
        categoria: 'REPARACION',
        precio: 4000,
        tiempoEstimado: 120,
        activo: true,
      },
    ]

    let creados = 0
    let existentes = 0

    for (const servicio of serviciosEjemplo) {
      const existente = await db.servicio.findUnique({
        where: { codigo: servicio.codigo }
      })

      if (!existente) {
        await db.servicio.create({ data: servicio })
        creados++
      } else {
        existentes++
      }
    }

    return NextResponse.json({
      success: true,
      message: `Servicios creados: ${creados}, ya existentes: ${existentes}`,
    })
  } catch (error) {
    console.error('Error al crear servicios de ejemplo:', error)
    return NextResponse.json(
      { success: false, error: 'Error al crear servicios de ejemplo' },
      { status: 500 }
    )
  }
}
