/**
 * Configuración del Price Tracker
 */

export const TRACKER_CONFIG = {
  // URL del producto a monitorear
  productUrl: process.env.PRODUCT_URL || 'https://www.liverpool.com.mx/tienda/pdp/cama-florencia-artex-de-madera-roble/1182817472?skuid=1182817472',
  
  // Selector del botón a clickear
  buttonSelector: 'button[data-skuid="1182441984"]',
  
  // Selector del precio
  priceSelector: '.m-product__price--collection p[class*="a-product__paragraphDiscountPrice"]:last',
  
  // Configuración de Email
  email: {
    from: process.env.GMAIL_USER || 'tracker@example.com',
    to: process.env.GMAIL_RECIPIENT || 'tracker@example.com',
    // Lee desde variable de ambiente: GMAIL_PASSWORD
    password: process.env.GMAIL_PASSWORD || 'P422w0rd',
    service: 'gmail'
  },
  
  // Frecuencia de chequeo: cada 3 horas (0 * * * *)
  // formato cron: minuto hora día_mes mes día_semana
  cronSchedule: process.env.CRON_SCHEDULE || '0 */3 * * *',
  
  // Ruta del archivo de data (histórico de precios)
  dataFile: process.env.DATA_FILE || 'data/price-history.json'
};
