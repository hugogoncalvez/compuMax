# Deploy de ServiTech en Vercel + Supabase

## Resumen

Esta guía te explica cómo deployar la aplicación ServiTech usando:
- **Vercel**: Hosting gratuito para la aplicación
- **Supabase**: Base de datos PostgreSQL gratuita (500MB)

---

## Paso 1: Crear cuenta en Supabase

1. Ve a [https://supabase.com](https://supabase.com)
2. Click en **"Start your project"**
3. Registrate con GitHub o email
4. Crea una **nueva organización** (si es tu primera vez)
5. Crea un **nuevo proyecto**:
   - Nombre: `servitech`
   - Contraseña de BD: **Guarda esta contraseña!**
   - Región: **East US (Ohio)** o la más cercana
   - Plan: **Free**

---

## Paso 2: Obtener las URLs de conexión

1. En tu proyecto Supabase, ve a **Settings** (icono de engranaje)
2. Click en **Database** en el menú izquierdo
3. Baja hasta la sección **Connection string**
4. Copia las dos URLs:

### DATABASE_URL (con pool)
```
postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true
```

### DIRECT_URL (sin pool)
```
postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-us-east-1.pooler.supabase.com:5432/postgres
```

⚠️ **Importante**: Reemplaza `[PASSWORD]` con la contraseña que creaste en el paso 1.

---

## Paso 3: Subir código a GitHub

### Opción A: Desde tu PC (recomendado)

```bash
# 1. Inicializar repositorio (si no existe)
cd ~/01-Proyectos/ServivioInformatico
git init

# 2. Crear .gitignore
cat > .gitignore << 'EOF'
node_modules/
.next/
.env
*.db
*.db-journal
.env.local
.env*.local
EOF

# 3. Agregar archivos
git add .

# 4. Commit
git commit -m "Proyecto ServiTech listo para Vercel"

# 5. Crear repo en GitHub y subir
# Primero crea el repo en github.com (sin README)
git remote add origin https://github.com/TU-USUARIO/servitech.git
git branch -M main
git push -u origin main
```

### Opción B: Descargar ZIP actualizado

El código actualizado está en:
```
/home/z/my-project/download/servitech-vercel.zip
```

Luego sube ese ZIP a GitHub como nuevo repositorio.

---

## Paso 4: Deploy en Vercel

1. Ve a [https://vercel.com](https://vercel.com)
2. Click en **"Sign Up"** → Registrate con GitHub
3. Click en **"Add New..."** → **"Project"**
4. Importa tu repositorio `servitech`
5. Configura las **Variables de Entorno**:

| Nombre | Valor |
|--------|-------|
| `DATABASE_URL` | `postgresql://postgres.[REF]:[PASS]@...pooler.supabase.com:6543/postgres?pgbouncer=true` |
| `DIRECT_URL` | `postgresql://postgres.[REF]:[PASS]@...pooler.supabase.com:5432/postgres` |

6. Click en **"Deploy"**
7. Espera 2-3 minutos ⏳

---

## Paso 5: Ejecutar migraciones

Una vez deployado, necesitas crear las tablas en la base de datos:

### Opción A: Desde Vercel CLI

```bash
# Instalar Vercel CLI
npm i -g vercel

# Login
vercel login

# Link al proyecto
vercel link

# Ejecutar migraciones
vercel env pull .env.local
npx prisma migrate deploy
```

### Opción B: Desde Supabase SQL Editor

1. Ve a tu proyecto en Supabase
2. Click en **SQL Editor**
3. Ejecuta el siguiente SQL:

```sql
-- Crear tablas manualmente (solo si no usaste migrate)
-- O puedes usar Prisma Studio local conectándote a la BD remota
```

### Opción C: Local con conexión remota (recomendado)

```bash
# En tu PC, actualiza el .env con las URLs de Supabase
# Luego ejecuta:
npx prisma db push

# Esto crea las tablas en Supabase desde tu PC
```

---

## Verificación

1. Abre la URL que te dio Vercel (ej: `https://servitech.vercel.app`)
2. La app debería funcionar correctamente
3. Prueba crear un cliente para verificar la conexión a la BD

---

## Comandos útiles

```bash
# Ver logs en Vercel
vercel logs

# Ver variables de entorno
vercel env ls

# Abrir Prisma Studio con BD remota
npx prisma studio

# Nueva migración
npx prisma migrate dev --name nombre_migracion
```

---

## Límites del plan gratuito

| Servicio | Límite |
|----------|--------|
| Vercel | 100GB bandwidth/mes, 100 builds/día |
| Supabase | 500MB base de datos, 1GB archivo, 5GB bandwidth |

Para un servicio técnico pequeño, estos límites son más que suficientes.

---

## Solución de problemas

### Error: "Can't reach database server"
- Verifica que las URLs de conexión sean correctas
- Asegúrate de que el proyecto Supabase no esté pausado

### Error: "Prisma Client could not be generated"
- Vercel ejecuta automáticamente `prisma generate`
- Si falla, verifica el build log

### La app carga pero no guarda datos
- Verifica las variables de entorno en Vercel
- Ejecuta `npx prisma db push` para crear las tablas

---

## Estructura de archivos modificados

```
prisma/
└── schema.prisma    # Cambiado a PostgreSQL

.env.example         # Plantilla de variables de entorno
vercel.json          # Configuración de Vercel
package.json         # Scripts actualizados para Vercel
```
