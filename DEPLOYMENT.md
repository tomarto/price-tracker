# 🚀 Guía de Deployment - Price Tracker

Ejecuta el Price Tracker en la nube de forma gratuita o económica. Aquí las mejores opciones sin necesidad de tarjeta de crédito o con free tier genial.

---

## 📋 Preparación (Antes de deployar)

### 1. Obtener Credenciales de Gmail

1. Ve a https://myaccount.google.com/
2. Activa **2-Step Verification**
3. Ve a https://myaccount.google.com/apppasswords
4. Selecciona: **Mail** y **Windows Computer**
5. Copia la contraseña generada (16 caracteres)

### 2. Preparar el Proyecto

```bash
npm install
npm run price-tracker:build
```

---

## ☁️ Opciones de Cloud Hosting

### 🥇 **Render.com** (MÁS RECOMENDADO)

**Ventajas:**
- ✅ Free tier: 750 horas/mes (¡más que suficiente!)
- ✅ Muy fácil de usar, similar a Heroku
- ✅ No requiere tarjeta (pero sí validación email)
- ✅ Background workers = perfect para cron jobs
- ✅ Variables de ambiente super fácil
- ✅ Node.js 18+ soportado

**Pasos:**

1. Regístrate en https://render.com (usa GitHub)

2. Crea nuevo "Background Worker":
   - Dashboard → New → Background Worker
   - Conecta tu repo GitHub
   - **Name:** `price-tracker`
   - **Runtime:** Node
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm run price-tracker`
   - **Plan:** Free

3. Variables de Ambiente (Environment):
   - Ve a Settings → Environment
   - Agrega:
     ```
     GMAIL_USER=tomarto11@gmail.com
     GMAIL_RECIPIENT=tomarto11@gmail.com
     GMAIL_PASSWORD=abcd1234efgh5678
     CRON_SCHEDULE=0 */3 * * *
     ```

4. Deploy: Click "Deploy"

✅ ¡Listo! Se ejecutará cada 3 horas automáticamente

---

### 🥈 **Railway.app**

**Ventajas:**
- ✅ Free tier: $5/mes de crédito (¡gratis!)
- ✅ Muy moderno y rápido
- ✅ Excelente UX
- ✅ Variables de ambiente integradas

**Pasos:**

1. Regístrate en https://railway.app (GitHub)

2. Click "New Project" → "Deploy from GitHub repo"

3. Selecciona tu repo `price-tracking`

4. En Railway Dashboard:
   - Variables tab
   - Agrega:
     ```
     GMAIL_USER=tomarto11@gmail.com
     GMAIL_RECIPIENT=tomarto11@gmail.com
     GMAIL_PASSWORD=abcd1234efgh5678
     CRON_SCHEDULE=0 */3 * * *
     ```

5. Edit `package.json` - asegúrate que existe:
   ```json
   "price-tracker": "node dist/price-tracker.js"
   ```

6. Settings → Start Command: `npm run price-tracker`

✅ ¡Deployado!

---

### 🥉 **Replit.com**

**Ventajas:**
- ✅ Free tier ilimitado (pero con límites de CPU)
- ✅ Super fácil, no necesita GitHub
- ✅ IDE integrado
- ✅ Ideal para testing

**Pasos:**

1. Ve a https://replit.com/login

2. Click "+ Create" → Selecciona "Node.js"

3. En el terminal:
   ```bash
   git clone https://github.com/TU_USUARIO/price-tracking.git
   cd price-tracking
   npm install
   ```

4. Crea archivo `.env` en root:
   ```
   GMAIL_USER=tomarto11@gmail.com
   GMAIL_PASSWORD=abcd1234efgh5678
   GMAIL_RECIPIENT=tomarto11@gmail.com
   CRON_SCHEDULE=0 */3 * * *
   ```

5. Crea archivo `run.sh`:
   ```bash
   #!/bin/bash
   npm run price-tracker
   ```

6. Terminal: `chmod +x run.sh && ./run.sh`

⚠️ **Nota:** Replit cierra sesiones inactivas. Para permanente, usa Render o Railway.

---

### 💜 **AWS Lambda** (si quieres serverless)

**Ventajas:**
- ✅ Free tier: 1M requests/mes
- ✅ Pago por uso (muy barato)
- ✅ Escalable automáticamente

**Contra:**
- ❌ Más complejo de setup
- ❌ Puppeteer requiere layer especial

**Setup básico:**

1. Crea función Lambda:
   ```bash
   sam init --runtime nodejs18.x
   ```

2. Template necesita:
   - Chromium layer
   - Nodemailer
   - node-cron

3. EventBridge rule para trigger cada 3 horas

**Más fácil:** Usar Render o Railway, honestamente.

---

### 🐳 **Docker + GCP Cloud Run** (intermedio)

**Ventajas:**
- ✅ Free tier: 2M invocaciones/mes
- ✅ Excelente rendimiento
- ✅ Escalable

**Pasos:**

1. Crea `Dockerfile`:
   ```dockerfile
   FROM node:18-slim
   
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci --only=production
   COPY . .
   RUN npm run build
   
   CMD ["npm", "run", "price-tracker"]
   ```

2. Crea `cloudbuild.yaml`

3. Deploy: `gcloud run deploy`

---

## 🆚 Comparativa Rápida

| Opción | Gratis | Fácil | Permanente | Recomendado |
|--------|--------|-------|-----------|------------|
| **Render** | ✅ (750h/mes) | ✅✅✅ | ✅ | ⭐⭐⭐⭐⭐ |
| **Railway** | ✅ ($5/mes) | ✅✅ | ✅ | ⭐⭐⭐⭐ |
| **Replit** | ✅ | ✅✅✅ | ❌ | ⭐⭐ |
| **AWS Lambda** | ⚠️ Complejo | ❌ | ✅ | ⭐⭐⭐ |
| **GCP Cloud Run** | ⚠️ Moderado | ⚠️ | ✅ | ⭐⭐⭐ |

**🎯 RECOMENDACIÓN:** **Render.com** es tu mejor opción. Fácil + Gratis + Confiable.

---

## 📝 Setup Final en Render.com (Paso a Paso)

### A. Prepara tu Repo

1. Asegúrate que `.gitignore` excluye:
   ```
   .env
   .env.local
   data/
   node_modules/
   dist/
   ```

2. Commit y push a GitHub:
   ```bash
   git add .
   git commit -m "Setup para deploy"
   git push origin main
   ```

### B. Crea Background Worker en Render

1. Login a https://render.com
2. Dashboard → New → Background Worker
3. Selecciona tu repo GitHub (autoriza si necesario)
4. Configura:
   - **Name:** price-tracker-liverpool
   - **Branch:** main
   - **Runtime:** Node
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm run price-tracker`
   - **Environment:** Select "Free"

5. Click "Create Background Worker"

### C. Agrega Variables de Ambiente

1. En el Background Worker settings:
2. Go to → Settings → Environment
3. Agrega estas variables:
   ```
   GMAIL_USER=tomarto11@gmail.com
   GMAIL_RECIPIENT=tomarto11@gmail.com
   GMAIL_PASSWORD=xxxx1111xxxx2222
   CRON_SCHEDULE=0 */3 * * *
   ```

4. Click "Save"

### D. Deploy y Monitorear

- El deploy comienza automáticamente
- Ve a Logs para ver output
- Deberías ver algo como:
  ```
  🚀 Price Tracker iniciado
  📅 Schedule: Cada 3 horas (0 */3 * * *)
  📧 Email: tomarto11@gmail.com
  ✅ Tracker en ejecución.
  ```

---

## 🔄 Actualizaciones Futuras

Para cambiar URL, selectores, email, etc.:

1. Edita `src/config.ts`
2. Push a GitHub
3. Render detecta cambio
4. Auto-deploy en segundos

---

## 🐛 Troubleshooting

### "Error: Port already in use"
→ Normal en background workers, ignora

### "Email no se envía"
→ Verifica GMAIL_PASSWORD es correcto (16 caracteres)

### "No encuentra el botón"
→ Liverpool cambió HTML. Actualiza selectores en `config.ts`

### "Script se detiene"
→ Render reinicia automáticamente. Check logs para errores.

---

## 💡 Pro Tips

1. **Historial de precios:** Se guarda en `data/price-history.json`. En Render persiste entre restarts.

2. **Cambiar frecuencia:** Edita `CRON_SCHEDULE`:
   - `0 */6 * * *` = cada 6 horas
   - `0 9,17 * * *` = 9 AM y 5 PM
   - `0 0 * * 0` = solo domingos

3. **Monitoreo:** Render tiene dashboard con logs en vivo

4. **Costo Real:** 
   - Render free: $0 (750 horas = ~31 días completos)
   - Railway: $0 (5 dólares gratis/mes)
   - AWS Lambda: $0 (1M requests gratis)

---

## ✨ ¡Listo!

Ya deberías estar recibiendo emails cada 3 horas cuando el precio cambie. 🎉

¿Preguntas? Revisa logs en el dashboard del proveedor.

