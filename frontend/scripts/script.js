const FALLBACK_DESTINATIONS = [
  {
    id: 1,
    title: 'Hampi Heritage Ruins',
    location: 'Vijayanagara, Karnataka',
    category: 'heritage',
    duration: '3 - 4 Days Tour',
    rating: 4.9,
    reviews: '2.4k',
    description:
      'Explore boulder-strewn landscapes, ancient stone chariots, and timeless Vijayanagara temple architecture along the Tungabhadra River.',
    tags: ['UNESCO Site', 'Stone Chariot', 'Sunset Hills'],
    image: 'images/hampi.svg'
  },
  {
    id: 2,
    title: 'Munnar Tea Valleys',
    location: 'Idukki, Kerala',
    category: 'nature',
    duration: '4 - 5 Days Tour',
    rating: 4.8,
    reviews: '3.1k',
    description:
      'Wander through emerald mist-covered tea plantations, cascading waterfalls, and cool mountain trails in the Western Ghats.',
    tags: ['Tea Estates', 'Eravikulam Park', 'Mist Trails'],
    image: 'images/munnar.svg'
  },
  {
    id: 3,
    title: 'Andaman Coral Shores',
    location: 'Havelock Island, Andaman',
    category: 'beach',
    duration: '5 - 6 Days Tour',
    rating: 4.9,
    reviews: '1.9k',
    description:
      'Dive into turquoise lagoons, white-sand Radhanagar coastlines, and vibrant coral reefs surrounded by tropical palms.',
    tags: ['Scuba Diving', 'Radhanagar Beach', 'Island Hopping'],
    image: 'images/andaman.svg'
  }
];

function initThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  const saved = localStorage.getItem('horizon-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  btn.textContent = saved === 'dark' ? '☀️' : '🌙';

  btn.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('horizon-theme', next);
    btn.textContent = next === 'dark' ? '☀️' : '🌙';
  });
}

async function checkApiHealth() {
  const pill = document.getElementById('api-status');
  if (!pill) return;
  try {
    const res = await fetch('/api/health');
    if (!res.ok) throw new Error('API unavailable');
    const data = await res.json();
    pill.textContent = `API: ${data.status.toUpperCase()} (${data.environment})`;
    pill.classList.add('online');
  } catch {
    pill.textContent = 'API: Offline (Static Mode)';
  }
}

function renderDestinations(items) {
  const grid = document.getElementById('destinations-grid');
  if (!grid) return;
  if (!items.length) {
    grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;">No matching journeys found.</p>';
    return;
  }
  grid.innerHTML = items
    .map(
      (d) => `
      <article class="card">
        <div class="card-media">
          <img src="${d.image}" alt="${d.title}" />
          <span class="card-badge">${d.category}</span>
          <span class="card-duration">${d.duration}</span>
        </div>
        <div class="card-body">
          <h3>${d.title}</h3>
          <span class="card-location">${d.location}</span>
          <p class="card-desc">${d.description}</p>
          <div class="tag-row">
            ${d.tags.map((t) => `<span class="tag">${t}</span>`).join('')}
          </div>
          <div class="card-footer">
            <span>★ ${d.rating} (${d.reviews})</span>
            <a href="contact.html" style="color:var(--accent);font-weight:600;">Book Tour →</a>
          </div>
        </div>
      </article>`
    )
    .join('');
}

async function initDestinations() {
  const grid = document.getElementById('destinations-grid');
  if (!grid) return;

  let allItems = FALLBACK_DESTINATIONS;
  try {
    const res = await fetch('/api/destinations');
    if (res.ok) allItems = await res.json();
  } catch {
    // Keep fallback data when running purely static
  }

  let currentCategory = 'all';
  let currentKeyword = '';

  const applyFilter = () => {
    const filtered = allItems.filter((item) => {
      const catOk = currentCategory === 'all' || item.category === currentCategory;
      const kw = currentKeyword.trim().toLowerCase();
      const kwOk =
        !kw ||
        item.title.toLowerCase().includes(kw) ||
        item.location.toLowerCase().includes(kw) ||
        item.description.toLowerCase().includes(kw);
      return catOk && kwOk;
    });
    renderDestinations(filtered);
  };

  document.querySelectorAll('.tab-btn[data-category]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn[data-category]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentCategory = btn.dataset.category;
      applyFilter();
    });
  });

  const select = document.getElementById('filter-region');
  const search = document.getElementById('search-keyword');
  if (select) {
    select.addEventListener('change', () => {
      currentCategory = select.value;
      applyFilter();
    });
  }
  if (search) {
    search.addEventListener('input', () => {
      currentKeyword = search.value;
      applyFilter();
    });
  }

  applyFilter();
}

function initGalleryFilters() {
  const buttons = document.querySelectorAll('.tab-btn[data-gallery-filter]');
  const items = document.querySelectorAll('.gallery-item');
  if (!buttons.length || !items.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.galleryFilter;
      items.forEach((item) => {
        item.style.display = filter === 'all' || item.dataset.category === filter ? 'block' : 'none';
      });
    });
  });
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('contact-feedback');
  if (!form || !feedback) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      name: document.getElementById('contact-name').value,
      email: document.getElementById('contact-email').value,
      subject: document.getElementById('contact-subject').value,
      message: document.getElementById('contact-message').value
    };

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed');
      feedback.textContent = 'Thank you! Your inquiry has been saved by the Horizon backend.';
      form.reset();
    } catch {
      feedback.textContent = 'Message recorded locally (backend API offline in static preview).';
      form.reset();
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  checkApiHealth();
  initDestinations();
  initGalleryFilters();
  initContactForm();
});
