let allProducts = [];
let searchQuery = '';

function initUI() {
  document.getElementById('year-now').textContent = new Date().getFullYear();
  const btn = document.getElementById('theme-toggle');
  if (localStorage.getItem('td_theme') === 'dark') {
    document.body.classList.add('dark');
    btn.textContent = '☀️ Light';
  }
  btn.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    localStorage.setItem('td_theme', isDark ? 'dark' : 'light');
    btn.textContent = isDark ? '☀️ Light' : '🌙 Dark';
  });
}

async function loadProducts() {
  try {
    const res = await fetch('data/products.json');
    if (res.ok) {
      const data = await res.json();
      allProducts = data.products || [];
      renderProducts();
    }
  } catch (err) {
    console.warn('Error loading products:', err);
  }
}

function renderProducts() {
  const grid = document.getElementById('products-grid');
  const q = searchQuery.toLowerCase();
  const filtered = allProducts.filter((p) =>
    !q || p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
  );
  document.getElementById('product-count').textContent = `${filtered.length} deals`;

  if (!filtered.length) {
    grid.innerHTML = '<div class="loading-box">No trending products found.</div>';
    return;
  }

  grid.innerHTML = filtered.map((p) => `
    <div class="product-card">
      <img class="product-img" src="${p.image}" alt="${p.title}" loading="lazy" />
      <div class="product-body">
        <span class="product-cat">${p.category}</span>
        <h3 class="product-title">${p.title}</h3>
        <div class="price-row">
          <span class="price-now">$${p.price}</span>
          ${p.originalPrice ? `<span class="price-old">$${p.originalPrice}</span>` : ''}
          ${p.discount ? `<span class="discount-badge">-${p.discount}</span>` : ''}
        </div>
        <div class="product-meta">⭐ ${p.rating} • ${p.orders}+ orders</div>
        <a href="${p.link}" target="_blank" rel="noopener nofollow" class="btn-buy">View Deal on AliExpress →</a>
      </div>
    </div>
  `).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  initUI();
  loadProducts();
  document.getElementById('search-input').addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderProducts();
  });
});
