# 🛍️ Price Tracker Liverpool

Monitor automático de precios para productos en Liverpool México. Recibe alertas por email cuando el precio cambia (sube o baja).

## 🚀 Características

- ✅ Monitoreo automático cada 3 horas
- ✅ Alertas por email (📈 sube / 📉 baja)
- ✅ Historial de precios
- ✅ Deploy en la nube (Render.com, Railway.app)
- ✅ Configurable con variables de ambiente
- ✅ Fácil de personalizar para otros productos

## 📋 Requisitos

- Node.js 18+
- npm o yarn
- Contraseña de app de Gmail

## ⚡ Quick Start

### 1. Clonar y instalar

```bash
git clone https://github.com/tu-usuario/price-tracking.git
cd price-tracking
npm install
```

### 2. Configurar credenciales

Crea archivo `.env`:
```
GMAIL_USER=tu@gmail.com
GMAIL_RECIPIENT=tu@gmail.com
GMAIL_PASSWORD=xxxx1111xxxx2222
CRON_SCHEDULE=0 */3 * * *
```

> **¿Cómo obtener GMAIL_PASSWORD?**
> - Ve a https://myaccount.google.com/apppasswords
> - Selecciona Mail + Windows Computer
> - Copia la contraseña (16 caracteres)

### 3. Modo desarrollo

```bash
npm run dev
```

Verás output como:
```
🚀 Price Tracker iniciado
📅 Schedule: Cada 3 horas
📧 Email: tu@gmail.com
✅ Tracker en ejecución
```

## 🖥️ Modo producción

```bash
npm run build
npm start
```

## 🌐 Deployar a la nube

Ver [DEPLOYMENT.md](./DEPLOYMENT.md) para opciones:
- **Render.com** ⭐ (recomendado - free tier 750h/mes)
- Railway.app (free tier $5/mes)
- Replit.com (free tier ilimitado)

## ⚙️ Personalización

Edita `src/config.ts` para otro producto:

```ts
export const TRACKER_CONFIG = {
  productUrl: 'https://...',           // URL del producto
  buttonSelector: 'button[data-skuid]', // Selector del botón
  priceSelector: '.price',             // Selector del precio
  cronSchedule: '0 */3 * * *',         // Frecuencia
};
```

## 📧 Alertas por Email

Recibirás:
- Precio anterior y actual
- Cambio en $ y %
- Link al producto
- Timestamp de la alerta

## 📁 Estructura

```
src/
├── price-tracker.ts   # Script principal
├── config.ts          # Configuración
data/
└── price-history.json # Histórico
```

## 🔄 Variables de Ambiente

| Variable | Default | Descripción |
|----------|---------|-------------|
| `GMAIL_USER` | tomarto11@gmail.com | Email que envía |
| `GMAIL_RECIPIENT` | tomarto11@gmail.com | Email receptor |
| `GMAIL_PASSWORD` | - | Contraseña app Gmail |
| `CRON_SCHEDULE` | `0 */3 * * *` | Frecuencia (cron) |

## 💡 Frecuencias (CRON_SCHEDULE)

```
0 */3 * * *    # Cada 3 horas
0 */6 * * *    # Cada 6 horas
0 9,17 * * *   # 9 AM y 5 PM
0 0 * * 0      # Solo domingos a medianoche
*/5 * * * *    # Cada 5 minutos (desarrollo)
```

## 📝 Deployment (Render.com)

```bash
git push origin main
# Render auto-deploya en 2 minutos
# Revisa logs en Dashboard
```

## 🐛 Troubleshooting

**Error: "Cannot find button"**
→ Liverpool cambió HTML. Actualiza `buttonSelector` en `src/config.ts`

**Error: "Email not sent"**
→ Verifica `GMAIL_PASSWORD` sea válida (16 caracteres)

**Script se detiene**
→ Revisar logs. Render reinicia automáticamente.

## ✨ Tech Stack

- **Puppeteer** - Web scraping sin UI
- **Nodemailer** - Email SMTP
- **node-cron** - Scheduler
- **TypeScript** - Type safety

## 📚 Documentación Completa

- [DEPLOYMENT.md](./DEPLOYMENT.md) - Todas opciones de deploy
- [PRICE-TRACKER-README.md](./PRICE-TRACKER-README.md) - Documentación técnica

## 📄 Licencia

MIT

---

Hecho con ❤️ para automatizar monitoreo de precios.
