const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const APP_KEY = process.env.ALIEXPRESS_APP_KEY || '';
const APP_SECRET = process.env.ALIEXPRESS_APP_SECRET || '';
const TRACKING_ID = process.env.ALIEXPRESS_TRACKING_ID || 'default';

function signRequest(params, secret) {
  const sortedKeys = Object.keys(params).sort();
  let str = secret;
  for (const k of sortedKeys) {
    str += k + params[k];
  }
  str += secret;
  return crypto.createHash('md5').update(str, 'utf8').digest('hex').toUpperCase();
}

async function fetchHotProducts() {
  if (!APP_KEY || !APP_SECRET) {
    console.warn('ALIEXPRESS_APP_KEY atau ALIEXPRESS_APP_SECRET belum diset. Menggunakan data existing.');
    return;
  }

  const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 19);
  const params = {
    app_key: APP_KEY,
    method: 'aliexpress.affiliate.hotproduct.query',
    timestamp,
    sign_method: 'md5',
    format: 'json',
    v: '2.0',
    tracking_id: TRACKING_ID,
    target_currency: 'USD',
    target_language: 'EN',
    page_size: '24',
    sort: 'LAST_VOLUME_DESC'
  };

  params.sign = signRequest(params, APP_SECRET);

  const query = new URLSearchParams(params).toString();
  const url = `https://api-sg.aliexpress.com/sync?${query}`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const data = await res.json();
  const rawProducts =
    data?.aliexpress_affiliate_hotproduct_query_response?.resp_result?.result?.products?.product || [];

  const products = rawProducts.map((p) => ({
    id: String(p.product_id),
    title: p.product_title,
    price: p.target_sale_price || p.target_original_price || '0.00',
    originalPrice: p.target_original_price || '',
    discount: p.discount || '',
    rating: p.evaluate_rate || '4.8',
    orders: p.lastest_volume || 0,
    image: p.product_main_image_url,
    link: p.promotion_link || p.product_detail_url,
    category: p.first_level_category_name || 'Trending'
  }));

  const dataDir = path.join(__dirname, '..', 'data');
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

  fs.writeFileSync(
    path.join(dataDir, 'products.json'),
    JSON.stringify({ lastUpdated: new Date().toISOString(), total: products.length, products }, null, 2),
    'utf-8'
  );
  console.log(`Saved ${products.length} trending products to data/products.json`);
}

fetchHotProducts().catch((err) => {
  console.error('Error fetching AliExpress products:', err.message);
  process.exit(0);
});
