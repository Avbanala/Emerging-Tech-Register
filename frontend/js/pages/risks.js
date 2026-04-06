// Risk Overview Page
async function loadRisks() {
  const params = {
    urgency: document.getElementById('risk-filter-urgency').value,
    risk_score: document.getElementById('risk-filter-score').value,
    risk_category: document.getElementById('risk-filter-category').value,
    sort: 'risk_score',
    order: 'desc',
    limit: 50
  };

  try {
    const { data } = await api.getRiskAssessments(params);
    renderRiskTable(data);
  } catch (err) {
    console.error('Risk load error:', err);
  }
}

function renderRiskTable(assessments) {
  const body = document.getElementById('risk-body');
  const noRisks = document.getElementById('no-risks');
  const table = document.getElementById('risk-table');

  if (!assessments || assessments.length === 0) {
    table.style.display = 'none';
    noRisks.style.display = 'block';
    return;
  }

  table.style.display = 'table';
  noRisks.style.display = 'none';

  body.innerHTML = assessments.map(r => {
    const lines = JSON.parse(r.affected_lines || '[]');
    return `
      <tr class="risk-row risk-row-${r.risk_score}" onclick="navigateToDetail('${r.tech_slug}')">
        <td><strong>${escapeHtml(r.tech_name)}</strong></td>
        <td>${escapeHtml(r.tech_domain)}</td>
        <td><span class="badge badge-risk-${r.risk_score}">${r.risk_score}/5</span></td>
        <td>${escapeHtml(r.risk_category)}</td>
        <td><span class="badge badge-urgency-${r.urgency.toLowerCase().replace(' ', '-')}">${r.urgency}</span></td>
        <td>${lines.slice(0, 3).map(l => `<span class="tag tag-line-sm">${escapeHtml(l)}</span>`).join('')}${lines.length > 3 ? `<span class="tag">+${lines.length - 3}</span>` : ''}</td>
      </tr>
    `;
  }).join('');
}

// Filter event listeners
document.getElementById('risk-filter-urgency').addEventListener('change', loadRisks);
document.getElementById('risk-filter-score').addEventListener('change', loadRisks);
document.getElementById('risk-filter-category').addEventListener('change', loadRisks);
