// Technology Detail Page
async function loadTechDetail(slug) {
  const container = document.getElementById('tech-detail');

  try {
    const { data } = await api.getTechnology(slug);
    const t = data;

    const keyPlayers = JSON.parse(t.key_players || '[]');
    const sources = JSON.parse(t.sources || '[]');
    const tags = JSON.parse(t.tags || '[]');

    container.innerHTML = `
      <button class="btn-back" onclick="navigateBack()">← Back to Registry</button>

      <div class="detail-header">
        <h2>${escapeHtml(t.name)}</h2>
        <div class="detail-badges">
          <span class="badge badge-domain">${escapeHtml(t.domain)}</span>
          <span class="badge badge-subdomain">${escapeHtml(t.subdomain)}</span>
          <span class="badge badge-maturity-${t.maturity.toLowerCase().replace(' ', '-')}">${t.maturity}</span>
        </div>
      </div>

      <div class="detail-grid">
        <div class="detail-main">
          <div class="detail-section">
            <h3>Description</h3>
            <p>${escapeHtml(t.description)}</p>
          </div>

          <div class="detail-section">
            <h3>Insurance Relevance</h3>
            <p>${escapeHtml(t.insurance_relevance)}</p>
          </div>

          <div class="detail-section">
            <h3>Key Players</h3>
            <div class="tag-list">
              ${keyPlayers.map(p => `<span class="tag">${escapeHtml(p)}</span>`).join('')}
            </div>
          </div>

          <div class="detail-section">
            <h3>Tags</h3>
            <div class="tag-list">
              ${tags.map(tag => `<span class="tag tag-keyword">${escapeHtml(tag)}</span>`).join('')}
            </div>
          </div>

          <div class="detail-section">
            <h3>Sources</h3>
            <ul class="source-list">
              ${sources.map(s => `
                <li>
                  <a href="${escapeHtml(s.url)}" target="_blank">${escapeHtml(s.title || s.url)}</a>
                  <span class="credibility">Credibility: ${'★'.repeat(s.credibility || 0)}${'☆'.repeat(5 - (s.credibility || 0))}</span>
                </li>
              `).join('')}
            </ul>
          </div>
        </div>

        <div class="detail-sidebar">
          <div class="detail-meta-card">
            <h4>Metadata</h4>
            <dl>
              <dt>First Cataloged</dt><dd>${t.first_cataloged || 'N/A'}</dd>
              <dt>Last Updated</dt><dd>${t.last_updated || 'N/A'}</dd>
              <dt>Domain</dt><dd>${escapeHtml(t.domain)}</dd>
              <dt>Subdomain</dt><dd>${escapeHtml(t.subdomain)}</dd>
              <dt>Maturity</dt><dd>${t.maturity}</dd>
            </dl>
          </div>
        </div>
      </div>

      <div class="detail-section">
        <h3>Risk Assessments (${(t.risk_assessments || []).length})</h3>
        ${renderDetailRiskAssessments(t.risk_assessments || [])}
      </div>
    `;
  } catch (err) {
    container.innerHTML = `<button class="btn-back" onclick="navigateBack()">← Back</button>
      <p class="empty-msg">Error loading technology: ${err.message}</p>`;
  }
}

function renderDetailRiskAssessments(assessments) {
  if (assessments.length === 0) {
    return '<p class="empty-msg">No risk assessments yet.</p>';
  }

  return assessments.map(r => {
    const affectedLines = JSON.parse(r.affected_lines || '[]');
    const scenarios = JSON.parse(r.claims_scenarios || '[]');

    return `
      <div class="risk-card risk-level-${r.risk_score}">
        <div class="risk-card-header">
          <span class="badge badge-risk-${r.risk_score}">Risk: ${r.risk_score}/5</span>
          <span class="badge badge-category">${escapeHtml(r.risk_category)}</span>
          <span class="badge badge-urgency-${r.urgency.toLowerCase().replace(' ', '-')}">${r.urgency}</span>
        </div>

        <div class="risk-card-body">
          <p>${escapeHtml(r.risk_narrative)}</p>

          <h5>Affected Insurance Lines</h5>
          <div class="tag-list">
            ${affectedLines.map(l => `<span class="tag tag-line">${escapeHtml(l)}</span>`).join('')}
          </div>

          ${scenarios.length > 0 ? `
            <h5>Claims Scenarios</h5>
            ${scenarios.map(s => `
              <div class="scenario">
                <strong>${escapeHtml(s.title || 'Scenario')}</strong>
                <p>${escapeHtml(s.narrative || '')}</p>
                ${s.severity ? `<span class="badge badge-severity">${escapeHtml(s.severity)}</span>` : ''}
              </div>
            `).join('')}
          ` : ''}

          ${r.mitigation_notes ? `<h5>Mitigation Notes</h5><p>${escapeHtml(r.mitigation_notes)}</p>` : ''}
        </div>
      </div>
    `;
  }).join('');
}
