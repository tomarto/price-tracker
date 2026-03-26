# 🛍️ Price Tracker - Liverpool Cama Florencia

Automatización para monitorear el precio de un producto en Liverpool México y recibir alertas por email cuando el precio suba o baje.

## 🚀 Características

- ✅ Visita automáticamente la página del producto
- ✅ Clickea el botón para seleccionar variante
- ✅ Extrae el precio actual
- ✅ Compara con el precio anterior
- ✅ Envía email si el precio cambió (sube o baja)
- ✅ Ejecuta cada 3 horas automáticamente
- ✅ Mantiene historial de precios

## 📋 Requisitos

- Node.js 18+ 
- npm o yarn
- Contraseña de app de Gmail (ver sección Setup)

## ⚙️ Setup

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar credenciales de Gmail

#### Opción A: Gmail con Contraseña de App (Recomendado)

1. Activa 2FA en tu cuenta Google
2. Ve a: https://myaccount.google.com/apppasswords
3. Selecciona "Mail" y "Windows Computer"
4. Copia la contraseña generada
5. En `src/config.ts`, reemplaza:
   ```ts
   password: 'AQUI_PEGA_LA_CONTRASENA_GENERADA'
   ```

#### Opción B: Usar variable de entorno

Crea un archivo `.env.local`:
```
GMAIL_PASSWORD=tu_contrasena_app
```

Luego en `src/config.ts` cámbialo a:
```ts
password: process.env.GMAIL_PASSWORD || 'P422w0rd'
```

### 3. Personalizar configuración (opcional)

Edita `src/config.ts` para cambiar:
- `productUrl` - URL del producto
- `buttonSelector` - Selector del botón
- `priceSelector` - Selector del precio
- `email.to` - Email receptor de alertas
- `cronSchedule` - Frecuencia (default: cada 3 horas)

## 🏃 Ejecutar

### Modo Desarrollo (con ts-node)

```bash
npm run price-tracker:dev
```

### Modo Producción (compilado)

```bash
npm run build
npm run price-tracker
```

## 📊 Output Esperado

```
🚀 Price Tracker iniciado
📅 Schedule: Cada 3 horas (0 */3 * * *)
📧 Email: tomarto11@gmail.com
✅ Tracker en ejecución. Presiona Ctrl+C para detener.

🔍 Iniciando scraping en 26/3/2026, 14:30:00
📄 Visitando: https://www.liverpool.com.mx/tienda/pdp/...
✓ Botón encontrado
✓ Botón clickeado
💰 Precio encontrado: $2,499.00

✓ Primer registro de precio: $2,499.00
✅ Precio registrado: $2,499.00
```

## 📧 Email de Alerta

Cuando el precio cambia, recibirás un email con:
- 📈 SUBIÓ o 📉 BAJÓ
- Precio anterior y nuevo
- Diferencia en cantidad y porcentaje
- Link al producto

## 📁 Estructura de Archivos

```
src/
├── price-tracker.ts    # Script principal
├── config.ts           # Configuración
└── ... otros archivos Angular

data/
└── price-history.json  # Historial de precios (generado automáticamente)
```

## 🔄 Horario de Ejecución

**Formato cron:** `0 */3 * * *`

Executa a:
- 00:00 (medianoche)
- 03:00
- 06:00
- 09:00
- 12:00 (mediodía)
- 15:00
- 18:00
- 21:00

## 🐛 Troubleshooting

### Error: `tsx must be loaded with --import`
Upgradeá Node.js a v18.19.0 o superior

### Error: `ENOENT: no such file or directory, open 'data/price-history.json'`
Normal en la primera ejecución, se crea automáticamente

### Email no se envía
1. Verifica que 2FA esté activado en Google
2. Verifica la contraseña de app
3. Revisa archivo de logs/output

### Precio no se extrae
1. Verifica que el selector siga siendo válido (Liverpool puede cambiar HTML)
2. Imprime `page.content()` para debuggear
3. Prueba manualmente visitando el sitio

## 🚀 Deploy a Servidor

### Opción 1: Render.com (Recomendado)

1. Push a GitHub
2. Conecta repo en Render
3. Crea "Background Worker"
4. Build: `npm install`
5. Start: `npm run build && npm run price-tracker`
6. Agrega variables de entorno (`GMAIL_PASSWORD`)

### Opción 2: Heroku

```bash
heroku login
heroku create mi-price-tracker
git push heroku main
```

## 📝 Notas

- La primera ejecución registra el precio inicial
- Luego compara en cada ejecución posterior
- El historial se guarda en JSON simple (puede expandirse a DB)
- Puppeteer descarga el navegador automáticamente (~200MB)

## 📧 Soporte

Si tienes issues, revisa:
1. Node.js version correcta
2. Credenciales de Gmail correctas
3. Selector CSS sigue siendo válido

¡Éxito! 🎉
