// Dashboard Page
let domainChart, riskChart, domainRiskChart, maturityChart;

async function loadDashboard() {
  try {
    const { data } = await api.getDashboardStats();

    // Summary cards
    document.getElementById('stat-total').textContent = data.totalTechnologies;

    const urgencyMap = {};
    (data.byUrgency || []).forEach(u => { urgencyMap[u.urgency] = u.count; });
    document.getElementById('stat-action').textContent = urgencyMap['Action Required'] || 0;
    document.getElementById('stat-monitor').textContent = urgencyMap['Monitor'] || 0;
    document.getElementById('stat-watch').textContent = urgencyMap['Watch'] || 0;

    // Domain chart
    renderDomainChart(data.byDomain || []);
    renderRiskDistChart(data.byRiskScore || []);
    renderDomainRiskChart(data.avgRiskByDomain || []);
    renderMaturityChart(data.byMaturity || []);
    renderActionAlerts(data.actionRequired || []);
    renderRecentAdditions(data.recentAdditions || []);
  } catch (err) {
    console.error('Dashboard load error:', err);
  }
}

function renderDomainChart(byDomain) {
  const canvas = document.getElementById('domain-chart');
  if (domainChart) domainChart.destroy();

  const colors = ['#1a1a2e', '#16213e', '#0f3460', '#533483', '#e94560',
    '#4fc3f7', '#4caf50', '#ff9800', '#9c27b0', '#00bcd4'];

  domainChart = new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: byDomain.map(d => d.domain),
      datasets: [{
        data: byDomain.map(d => d.count),
        backgroundColor: colors.slice(0, byDomain.length),
        borderWidth: 2, borderColor: '#fff'
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { position: 'bottom', labels: { padding: 12, usePointStyle: true } } }
    }
  });
}

function renderRiskDistChart(byRisk) {
  const canvas = document.getElementById('risk-chart');
  if (riskChart) riskChart.destroy();

  const riskColors = { 1: '#4caf50', 2: '#8bc34a', 3: '#ffc107', 4: '#ff9800', 5: '#f44336' };
  const labels = ['1 - Minimal', '2 - Low', '3 - Moderate', '4 - High', '5 - Critical'];

  riskChart = new Chart(canvas, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Assessments',
        data: [1, 2, 3, 4, 5].map(s => {
          const found = byRisk.find(r => r.risk_score === s);
          return found ? found.count : 0;
        }),
        backgroundColor: [1, 2, 3, 4, 5].map(s => riskColors[s]),
        borderRadius: 4
      }]
    },
    options: {
      responsive: true,
      scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
      plugins: { legend: { display: false } }
    }
  });
}

function renderDomainRiskChart(avgRisk) {
  const canvas = document.getElementById('domain-risk-chart');
  if (domainRiskChart) domainRiskChart.destroy();

  domainRiskChart = new Chart(canvas, {
    type: 'bar',
    data: {
      labels: avgRisk.map(d => d.domain),
      datasets: [{
        label: 'Avg Risk Score',
        data: avgRisk.map(d => d.avg_risk),
        backgroundColor: avgRisk.map(d =>
          d.avg_risk >= 4 ? '#f44336' : d.avg_risk >= 3 ? '#ff9800' : d.avg_risk >= 2 ? '#ffc107' : '#4caf50'
        ),
        borderRadius: 4
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      scales: { x: { min: 0, max: 5 } },
      plugins: { legend: { display: false } }
    }
  });
}

function renderMaturityChart(byMaturity) {
  const canvas = document.getElementById('maturity-chart');
  if (maturityChart) maturityChart.destroy();

  const maturityColors = {
    'Research': '#9c27b0', 'Prototype': '#2196f3', 'Early Adoption': '#ff9800',
    'Mainstream': '#4caf50', 'Declining': '#9e9e9e'
  };
  const order = ['Research', 'Prototype', 'Early Adoption', 'Mainstream', 'Declining'];

  maturityChart = new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: order,
      datasets: [{
        data: order.map(m => {
          const found = byMaturity.find(b => b.maturity === m);
          return found ? found.count : 0;
        }),
        backgroundColor: order.map(m => maturityColors[m]),
        borderWidth: 2, borderColor: '#fff'
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { position: 'bottom', labels: { padding: 12, usePointStyle: true } } }
    }
  });
}

function renderActionAlerts(alerts) {
  const container = document.getElementById('action-alerts');
  if (alerts.length === 0) {
    container.innerHTML = '<p class="empty-msg">No action items — all clear.</p>';
    return;
  }

  container.innerHTML = alerts.map(a => `
    <div class="alert-item alert-${a.urgency.toLowerCase().replace(' ', '-')}">
      <div class="alert-header">
        <span class="alert-tech" onclick="navigateToDetail('${a.tech_slug}')">${escapeHtml(a.tech_name)}</span>
        <span class="badge badge-risk-${a.risk_score}">Risk: ${a.risk_score}/5</span>
        <span class="badge badge-urgency-action">Action Required</span>
      </div>
      <p class="alert-narrative">${escapeHtml(a.risk_narrative?.substring(0, 200) || '')}...</p>
    </div>
  `).join('');
}

function renderRecentAdditions(recent) {
  const container = document.getElementById('recent-additions');
  if (recent.length === 0) {
    container.innerHTML = '<p class="empty-msg">No technologies cataloged yet.</p>';
    return;
  }

  container.innerHTML = recent.map(t => `
    <div class="recent-item" onclick="navigateToDetail('${t.slug}')">
      <span class="recent-name">${escapeHtml(t.name)}</span>
      <span class="badge badge-domain">${escapeHtml(t.domain)}</span>
      <span class="badge badge-maturity-${t.maturity.toLowerCase().replace(' ', '-')}">${t.maturity}</span>
      <span class="recent-date">${t.first_cataloged}</span>
    </div>
  `).join('');
}

function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
