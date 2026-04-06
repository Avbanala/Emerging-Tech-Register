// Registry Page — Tech browser with search and filter
let registryPage = 1;

async function loadRegistry() {
  const params = {
    page: registryPage,
    limit: 12,
    domain: document.getElementById('filter-domain').value,
    maturity: document.getElementById('filter-maturity').value,
    search: document.getElementById('search-input').value,
    sort: document.getElementById('filter-sort').value
  };

  try {
    const { data, pagination } = await api.getTechnologies(params);
    renderTechGrid(data);
    renderPagination(pagination);
    populateDomainFilter();
  } catch (err) {
    console.error('Registry load error:', err);
    document.getElementById('tech-grid').innerHTML =
      '<p class="empty-msg">Error loading technologies.</p>';
  }
}

function renderTechGrid(technologies) {
  const grid = document.getElementById('tech-grid');

  if (!technologies || technologies.length === 0) {
    grid.innerHTML = '<p class="empty-msg">No technologies found.</p>';
    return;
  }

  grid.innerHTML = technologies.map(t => {
    const riskColor = getRiskColor(t.avg_risk_score);
    const urgencyClass = t.highest_urgency ? `badge-urgency-${t.highest_urgency.toLowerCase().replace(' ', '-')}` : '';

    return `
      <div class="tech-card" onclick="navigateToDetail('${t.slug}')">
        <div class="tech-card-header">
          <h4>${escapeHtml(t.name)}</h4>
          ${t.highest_urgency ? `<span class="badge ${urgencyClass}">${t.highest_urgency}</span>` : ''}
        </div>
        <div class="tech-card-meta">
          <span class="badge badge-domain">${escapeHtml(t.domain)}</span>
          <span class="badge badge-maturity-${t.maturity.toLowerCase().replace(' ', '-')}">${t.maturity}</span>
        </div>
        <p class="tech-card-desc">${escapeHtml(t.description?.substring(0, 150) || '')}...</p>
        <div class="tech-card-footer">
          ${t.avg_risk_score ? `<span class="risk-indicator" style="color:${riskColor}">Risk: ${Number(t.avg_risk_score).toFixed(1)}/5</span>` : ''}
          <span class="tech-date">${t.last_updated || ''}</span>
        </div>
      </div>
    `;
  }).join('');
}

function renderPagination(pagination) {
  const container = document.getElementById('pagination');
  if (!pagination || pagination.pages <= 1) {
    container.innerHTML = '';
    return;
  }

  let html = '';
  for (let i = 1; i <= pagination.pages; i++) {
    html += `<button class="page-btn ${i === pagination.page ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
  }
  container.innerHTML = html;
}

function goToPage(page) {
  registryPage = page;
  loadRegistry();
}

async function populateDomainFilter() {
  const select = document.getElementById('filter-domain');
  if (select.options.length > 1) return; // already populated

  try {
    const { data } = await api.getDomains();
    data.forEach(d => {
      const opt = document.createElement('option');
      opt.value = d.name;
      opt.textContent = `${d.name} (${d.totalCount})`;
      select.appendChild(opt);
    });
  } catch (err) {
    console.error('Error loading domains:', err);
  }
}

function getRiskColor(score) {
  if (!score) return '#999';
  if (score >= 4) return '#f44336';
  if (score >= 3) return '#ff9800';
  if (score >= 2) return '#ffc107';
  return '#4caf50';
}

// Event listeners for filters
document.getElementById('search-input').addEventListener('input', debounce(() => {
  registryPage = 1;
  loadRegistry();
}, 300));

document.getElementById('filter-domain').addEventListener('change', () => { registryPage = 1; loadRegistry(); });
document.getElementById('filter-maturity').addEventListener('change', () => { registryPage = 1; loadRegistry(); });
document.getElementById('filter-sort').addEventListener('change', () => loadRegistry());

function debounce(fn, ms) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  };
}
