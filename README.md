# ¡Y que vivan las flores!

Tienda floral de Villa Elisa: catálogo, categorías, personalización de productos, carrito persistente, checkout con transferencia o efectivo y resumen para WhatsApp. Incluye consultas de eventos y administración privada de productos, fotografías, stock, categorías y pedidos.

## Conectar GitHub

En Lovable, abrir **Configuración del proyecto → Git → GitHub**, autorizar la cuenta y conectar el proyecto. Lovable crea un repositorio privado nuevo; no se puede vincular uno ya existente. La conexión y la publicación de la web son acciones separadas.

El código incluye dependencias fijadas en `bun.lock`, pruebas y migraciones existentes. Los datos de clientes, pedidos, cuentas y archivos de Lovable Cloud no se trasladan por conectar GitHub. Las migraciones no se aplican automáticamente al sincronizar código.

## Desarrollo local

Requisitos: Bun y Node.js 22 o posterior.

```sh
bun install --frozen-lockfile
bun run dev
bun run test --maxWorkers=2
```

La configuración pública utiliza `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`. En Lovable se administra automáticamente. Fuera de Lovable, configurar el servicio de datos, almacenamiento, autenticación y las variables privadas de servidor en el alojamiento: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` y `SUPABASE_SERVICE_ROLE_KEY`. La clave privada de Lovable Cloud no se puede exportar; un alojamiento independiente necesita su propio servicio equivalente. Nunca guardar claves privadas ni sesiones en el repositorio. La configuración pública no es una contraseña; toda autorización debe seguir comprobándose en el servidor.

Las fotografías usan el servicio de assets de Lovable; para otro alojamiento es necesario conservarlas y adaptar sus URLs. El proyecto utiliza TanStack Start, React, TypeScript y Tailwind CSS, con servidor compatible con Cloudflare Workers.

## Antes de recibir pedidos reales

- Reemplazar el catálogo de demostración por fotos, precios y stock reales desde la administración.
- Crear y confirmar la cuenta autorizada `codecuboweb@gmail.com` desde `/auth`; el permiso se verifica en el servidor.
- El checkout muestra el alias MESSIPRO y el titular valentin irusta. Confirmar disponibilidad e importe final antes de transferir y enviar el comprobante por WhatsApp.
- El costo de envío y la fecha solicitada se confirman con la florería; el total incluye solo productos.
- WhatsApp abre el resumen preparado, pero el cliente debe tocar **Enviar**. No se realiza un cobro automático.
- Publicar la web desde Lovable cuando los datos comerciales estén confirmados.
