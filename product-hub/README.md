# Product Hub

Aplicacion web para cargar, analizar, validar y trabajar catalogos de productos de eCommerce desde Excel.

Esta version no usa base de datos todavia. El backend mantiene los productos en memoria durante la sesion del servidor y el frontend mantiene los cambios de trabajo en Zustand. La capa de servicios esta separada para que luego sea sencillo reemplazar el repositorio en memoria por Prisma/SQLite o PostgreSQL.

## Stack

- Frontend: React 18, TypeScript, Vite, Zustand, TanStack Table, Recharts
- Backend: Node.js, Express, TypeScript, ExcelJS
- Persistencia temporal: memoria del proceso

## Inicio

```bash
npm install
npm run dev
```

Backend: `http://localhost:4000`

Frontend: `http://localhost:3000`

## Flujo

1. Sube un `.xlsx` con las columnas esperadas.
2. El backend parsea el archivo, normaliza valores vacios y guarda la coleccion en memoria.
3. Dashboard, KPI Detail, Validator y Trabajar Productos consumen los endpoints.
4. Las asignaciones manuales se guardan en memoria con `PUT /api/products/:sku`.
5. Exporta los productos trabajados a Excel.

Al reiniciar el backend se pierde la informacion cargada. Ese es el unico comportamiento intencionalmente temporal de esta etapa.
