const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { initDb, execute, saveDb } = require('../src/db');

function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

async function seed() {
  console.log('Initializing database...');
  await initDb();

  const dataDir = path.join(__dirname, '../../data/raw');

  // Load technology seed data
  const techFiles = ['ai-technologies.json', 'cross-domain-technologies.json'];
  let techCount = 0;

  for (const file of techFiles) {
    const filePath = path.join(dataDir, file);
    if (fs.existsSync(filePath)) {
      const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      console.log(`Loading ${data.length} entries from ${file}...`);

      for (const t of data) {
        execute(`
          INSERT OR REPLACE INTO technologies (id, name, slug, domain, subdomain, description, maturity,
            key_players, insurance_relevance, adoption_signals, first_cataloged, last_updated, sources, tags)
          VALUES ($id, $name, $slug, $domain, $subdomain, $description, $maturity,
            $key_players, $insurance_relevance, $adoption_signals, $first_cataloged, $last_updated, $sources, $tags)
        `, {
          $id: t.id || uuidv4(),
          $name: t.name,
          $slug: t.slug || slugify(t.name),
          $domain: t.domain,
          $subdomain: t.subdomain,
          $description: t.description,
          $maturity: t.maturity,
          $key_players: JSON.stringify(t.key_players || []),
          $insurance_relevance: t.insurance_relevance,
          $adoption_signals: JSON.stringify(t.adoption_signals || []),
          $first_cataloged: t.first_cataloged || new Date().toISOString().split('T')[0],
          $last_updated: t.last_updated || new Date().toISOString().split('T')[0],
          $sources: JSON.stringify(t.sources || []),
          $tags: JSON.stringify(t.tags || [])
        });
        techCount++;
      }
    } else {
      console.warn(`Seed file not found: ${file}`);
    }
  }

  console.log(`Inserted ${techCount} technologies.`);

  // Load risk assessment seed data
  const riskFile = path.join(dataDir, 'risk-assessments.json');
  if (fs.existsSync(riskFile)) {
    const risks = JSON.parse(fs.readFileSync(riskFile, 'utf-8'));
    console.log(`Loading ${risks.length} risk assessments...`);

    for (const r of risks) {
      execute(`
        INSERT OR REPLACE INTO risk_assessments (id, tech_entry_id, risk_score, risk_category,
          affected_lines, risk_narrative, claims_scenarios, urgency, mitigation_notes,
          regulatory_landscape, assessed_by, assessed_date)
        VALUES ($id, $tech_entry_id, $risk_score, $risk_category,
          $affected_lines, $risk_narrative, $claims_scenarios, $urgency, $mitigation_notes,
          $regulatory_landscape, $assessed_by, $assessed_date)
      `, {
        $id: r.id || uuidv4(),
        $tech_entry_id: r.tech_entry_id,
        $risk_score: r.risk_score,
        $risk_category: r.risk_category,
        $affected_lines: JSON.stringify(r.affected_lines || []),
        $risk_narrative: r.risk_narrative,
        $claims_scenarios: JSON.stringify(r.claims_scenarios || []),
        $urgency: r.urgency,
        $mitigation_notes: r.mitigation_notes || '',
        $regulatory_landscape: r.regulatory_landscape || '',
        $assessed_by: r.assessed_by || 'system',
        $assessed_date: r.assessed_date || new Date().toISOString().split('T')[0]
      });
    }

    console.log(`Inserted ${risks.length} risk assessments.`);
  } else {
    console.warn('Risk assessments seed file not found.');
  }

  saveDb();
  console.log('Seeding complete!');
}

seed().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
