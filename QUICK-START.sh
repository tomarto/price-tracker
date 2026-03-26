#!/bin/bash
# Quick Start Guide para Price Tracker

echo "🚀 Price Tracker - Setup Rápido"
echo "================================"
echo ""

# Step 1: Install dependencies
echo "📦 Paso 1: Instalando dependencias..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Dependencias instaladas"
else
    echo "❌ Error al instalar dependencias"
    exit 1
fi

echo ""
echo "⚙️ Paso 2: Configurando credenciales..."
echo ""
echo "IMPORTANTE: Para que el email funcione:"
echo "1. Activa 2FA en https://myaccount.google.com/"
echo "2. Ve a https://myaccount.google.com/apppasswords"
echo "3. Selecciona 'Mail' y 'Windows Computer'"
echo "4. Copia la contraseña generada"
echo "5. Edita src/config.ts y reemplaza:"
echo "   password: 'P422w0rd'  -->  password: 'TU_CONTRASENA_AQUI'"
echo ""
echo "📝 Luego presiona Enter para continuar..."
read

echo ""
echo "🧪 Paso 3: Probando el script..."
npm run price-tracker:dev

echo ""
echo "✅ ¡Setup completado!"
echo "📅 Para ejecutar automáticamente:"
echo "   npm run price-tracker:dev     (desarrollo con ts-node)"
echo "   npm run price-tracker:build   (compilar y ejecutar)"
echo ""
