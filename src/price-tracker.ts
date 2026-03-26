/**
 * Price Tracker - Monitorea el precio de un producto en Liverpool
 * Visita la página, clickea el botón, extrae el precio y envía email si cambió
 */

import puppeteer, { Browser, Page } from 'puppeteer';
import cron from 'node-cron';
import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';
import { TRACKER_CONFIG } from './config';

interface PriceRecord {
  price: string;
  date: string;
  currency?: string;
}

interface MailerConfig {
  from: string;
  to: string;
  password: string;
  service: string;
}

/**
 * Lee el historial de precios anterior
 */
function loadPriceHistory(): PriceRecord | null {
  const dataDir = path.dirname(TRACKER_CONFIG.dataFile);
  
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  
  try {
    if (fs.existsSync(TRACKER_CONFIG.dataFile)) {
      const data = fs.readFileSync(TRACKER_CONFIG.dataFile, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.log('Historial no encontrado o corrupto, iniciando nuevo registro');
  }
  
  return null;
}

/**
 * Guarda el nuevo precio en el historial
 */
function savePriceHistory(record: PriceRecord): void {
  const dataDir = path.dirname(TRACKER_CONFIG.dataFile);
  
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  
  fs.writeFileSync(TRACKER_CONFIG.dataFile, JSON.stringify(record, null, 2));
  console.log(`✅ Precio registrado: ${record.price} (${record.date})`);
}

/**
 * Configura el transporte de email
 */
function setupEmailTransport(config: MailerConfig) {
  return nodemailer.createTransport({
    service: config.service,
    auth: {
      user: config.from,
      pass: config.password
    }
  });
}

/**
 * Envía email con alerta de cambio de precio
 */
async function sendPriceAlert(
  oldPrice: string,
  newPrice: string,
  changeType: 'UP' | 'DOWN'
): Promise<void> {
  const transporter = setupEmailTransport(TRACKER_CONFIG.email);
  
  const oldNum = parseFloat(oldPrice.replace(/[^\d.]/g, ''));
  const newNum = parseFloat(newPrice.replace(/[^\d.]/g, ''));
  const difference = Math.abs(newNum - oldNum);
  const percentChange = ((difference / oldNum) * 100).toFixed(2);
  
  const emoji = changeType === 'UP' ? '📈 SUBIÓ' : '📉 BAJÓ';
  const subject = `${emoji} Alerta de Precio - Liverpool Cama Florencia`;
  
  const htmlContent = `
    <h2>${emoji} Alerta de Cambio de Precio</h2>
    <p><strong>Producto:</strong> Cama Florencia Artex</p>
    <p><strong>Precio anterior:</strong> ${oldPrice}</p>
    <p><strong>Precio actual:</strong> ${newPrice}</p>
    <p><strong>Cambio:</strong> ${changeType === 'UP' ? '+' : '-'}$${difference.toFixed(2)} (${percentChange}%)</p>
    <p><strong>Fecha:</strong> ${new Date().toLocaleString('es-MX')}</p>
    <hr />
    <p><a href="${TRACKER_CONFIG.productUrl}">Ver producto en Liverpool</a></p>
  `;
  
  try {
    await transporter.sendMail({
      from: TRACKER_CONFIG.email.from,
      to: TRACKER_CONFIG.email.to,
      subject,
      html: htmlContent,
      text: `${emoji}\nPrecio anterior: ${oldPrice}\nPrecio actual: ${newPrice}\nCambio: ${percentChange}%`
    });
    
    console.log(`📧 Email enviado exitosamente a ${TRACKER_CONFIG.email.to}`);
  } catch (error) {
    console.error('❌ Error al enviar email:', error);
  }
}

/**
 * Limpia y formatea el precio extraído
 */
function cleanPrice(priceText: string): string {
  try {
    // Remover espacios en blanco extras
    let cleaned = priceText.trim();
    
    // Debuggear: mostrar caracteres individuales
    console.log(`   Precio raw: "${cleaned}"`);
    console.log(`   Caracteres: ${Array.from(cleaned).map(c => `'${c}'(${c.charCodeAt(0)})`).join(', ')}`);
    
    // Extraer solo números, coma y punto
    // Formato esperado: $XX,XXX.XX o $XX.XXX,XX
    const numericPart = cleaned.replace(/[^\d,.]/g, '');
    
    console.log(`   Numérico: "${numericPart}"`);
    
    // Determinar separador de miles y decimal
    // Si hay múltiples comas/puntos, el último es el decimal
    const lastCommaIndex = numericPart.lastIndexOf(',');
    const lastDotIndex = numericPart.lastIndexOf('.');
    
    let formattedPrice: string;
    
    if (lastCommaIndex > lastDotIndex && lastCommaIndex === numericPart.length - 3) {
      // Formato: 1.234,56 (coma como decimal)
      formattedPrice = numericPart.replace(/\./g, '').replace(',', '.');
    } else if (lastDotIndex > lastCommaIndex && lastDotIndex === numericPart.length - 3) {
      // Formato: 1,234.56 (punto como decimal)
      formattedPrice = numericPart.replace(/,/g, '');
    } else {
      // Sin formato especial
      formattedPrice = numericPart;
    }
    
    const finalPrice = `$${formattedPrice}`;
    console.log(`   Precio limpio: "${finalPrice}"\n`);
    return finalPrice;
  } catch (error) {
    console.error('⚠️ Error al limpiar precio, usando original:', priceText);
    return priceText;
  }
}

/**
 * Extrae el precio de la página
 */
async function extractPrice(page: Page): Promise<string> {
  try {
    const baseSelectorWithoutLast = '.m-product__price--collection p[class*="a-product__paragraphDiscountPrice"]';
    
    // Obtener TODOS los elementos con ese selector
    const prices = await page.$$eval(baseSelectorWithoutLast, (elements) => {
      return elements.map(el => el.textContent?.trim() || '').filter(p => p);
    });
    
    if (!prices || prices.length === 0) {
      throw new Error('No se encontraron elementos con precio');
    }
    
    // Tomar el último elemento (el precio real)
    let price = prices[prices.length - 1];
    
    if (!price) {
      throw new Error('El último elemento de precio está vacío');
    }
    
    // Limpiar y formatear el precio
    price = cleanPrice(price);
    
    return price;
  } catch (error) {
    console.error('❌ Error al extraer precio:', error);
    throw error;
  }
}

/**
 * Realiza el scraping del producto
 */
async function scrapeProduct(): Promise<string | null> {
  let browser: Browser | null = null;
  
  try {
    console.log(`\n🔍 Iniciando scraping en ${new Date().toLocaleString('es-MX')}`);
    
    browser = await puppeteer.launch({
      headless: false,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-blink-features=AutomationControlled'
      ]
    });
    
    const page = await browser.newPage();
    
    // Bypass de detección de bot
    await page.evaluateOnNewDocument(() => {
      // @ts-ignore
      (navigator as any).webdriver = false;
    });
    
    // User Agent realista
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36'
    );
    
    // Headers realistas
    await page.setExtraHTTPHeaders({
      'Accept-Language': 'es-MX,es;q=0.9',
      'Referer': 'https://www.liverpool.com.mx/'
    });
    
    await page.setViewport({ width: 1366, height: 768 });
    
    console.log(`📄 Visitando: ${TRACKER_CONFIG.productUrl}`);
    await page.goto(TRACKER_CONFIG.productUrl, { 
      waitUntil: 'domcontentloaded',
      timeout: 60000 
    });
    
    // Esperar extra a que el DOM se estabilice y JS cargue
    await new Promise(resolve => setTimeout(resolve, 8000));
    

    // Esperar a que el botón esté disponible (aumentar timeout a 20 segundos)
    try {
      console.log(`⏳ Esperando botón: ${TRACKER_CONFIG.buttonSelector}`);
      await page.waitForSelector(TRACKER_CONFIG.buttonSelector, { timeout: 20000 });
      console.log(`✓ Botón encontrado`);
    } catch (error) {
      console.error(`❌ Botón NO encontrado después de 20 segundos`);
      console.log(`📍 Selector usado: ${TRACKER_CONFIG.buttonSelector}`);
      
      // Intentar debuggear: buscar botones similares
      const allButtons = await page.$$eval('button', buttons => 
        buttons.map((b, idx) => ({
          idx,
          text: b.textContent?.trim().substring(0, 50),
          classes: b.className,
          dataAttributes: Array.from(b.attributes)
            .filter((attr: any) => attr.name.startsWith('data-'))
            .map((attr: any) => `${attr.name}="${attr.value}"`)
        }))
      );
      console.log('📋 Botones encontrados en la página:', JSON.stringify(allButtons, null, 2));
      
      // Buscar específicamente por data-skuid
      const buttonsBySkuid = await page.$$eval('[data-skuid]', elements => 
        elements.map(el => ({
          tag: el.tagName,
          text: el.textContent?.trim(),
          'data-skuid': el.getAttribute('data-skuid')
        }))
      );
      console.log('🔍 Elementos con data-skuid:', JSON.stringify(buttonsBySkuid, null, 2));
      
      throw error;
    }
    
    // Clickear el botón
    await page.click(TRACKER_CONFIG.buttonSelector);
    console.log(`✓ Botón clickeado`);
    
    // Esperar a que se actualice el precio (pequeño delay)
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Extraer el precio
    const price = await extractPrice(page);
    console.log(`💰 Precio encontrado: ${price}`);
    
    await browser.close();
    return price;
    
  } catch (error) {
    console.error('❌ Error durante scraping:', error);
    if (browser) {
      await browser.close();
    }
    return null;
  }
}

/**
 * Función principal del tracker
 */
async function checkPrice(): Promise<void> {
  const newPrice = await scrapeProduct();
  
  if (!newPrice) {
    console.error('❌ No se pudo obtener el precio');
    return;
  }
  
  const oldRecord = loadPriceHistory();
  const newRecord: PriceRecord = {
    price: newPrice,
    date: new Date().toISOString()
  };
  
  if (oldRecord && oldRecord.price !== newPrice) {
    const oldNum = parseFloat(oldRecord.price.replace(/[^\d.]/g, ''));
    const newNum = parseFloat(newPrice.replace(/[^\d.]/g, ''));
    const changeType = newNum > oldNum ? 'UP' : 'DOWN';
    
    console.log(`\n⚠️  CAMBIO DETECTADO`);
    console.log(`   Anterior: ${oldRecord.price}`);
    console.log(`   Nuevo: ${newPrice}`);
    
    await sendPriceAlert(oldRecord.price, newPrice, changeType);
  } else if (oldRecord) {
    console.log(`✓ Precio sin cambios: ${newPrice}`);
  } else {
    console.log(`✓ Primer registro de precio: ${newPrice}`);
  }
  
  savePriceHistory(newRecord);
}

/**
 * Inicia el scheduler
 */
async function startTracker(): Promise<void> {
  console.log('🚀 Price Tracker iniciado');
  console.log(`📅 Schedule: Cada 3 horas (${TRACKER_CONFIG.cronSchedule})`);
  console.log(`📧 Email: ${TRACKER_CONFIG.email.to}`);
  
  // Ejecutar inmediatamente la primera vez
  await checkPrice();
  
  // Programar ejecuciones futuras
  cron.schedule(TRACKER_CONFIG.cronSchedule, async () => {
    console.log('\n' + '='.repeat(60));
    await checkPrice();
  });
  
  console.log('✅ Tracker en ejecución. Presiona Ctrl+C para detener.\n');
}

// Iniciar el tracker
startTracker().catch(error => {
  console.error('❌ Error crítico:', error);
  process.exit(1);
});
