const express = require('express');
const router = express.Router();
const { queryAll, queryOne } = require('../db');

// GET /api/dashboard/stats
router.get('/stats', (req, res, next) => {
  try {
    const totalTech = queryOne('SELECT COUNT(*) as count FROM technologies');

    const byDomain = queryAll(`
      SELECT domain, COUNT(*) as count
      FROM technologies
      GROUP BY domain
      ORDER BY count DESC
    `);

    const byMaturity = queryAll(`
      SELECT maturity, COUNT(*) as count
      FROM technologies
      GROUP BY maturity
    `);

    const byRiskScore = queryAll(`
      SELECT risk_score, COUNT(*) as count
      FROM risk_assessments
      GROUP BY risk_score
      ORDER BY risk_score DESC
    `);

    const byUrgency = queryAll(`
      SELECT urgency, COUNT(*) as count
      FROM risk_assessments
      GROUP BY urgency
    `);

    const actionRequired = queryAll(`
      SELECT r.*, t.name as tech_name, t.slug as tech_slug, t.domain as tech_domain
      FROM risk_assessments r
      JOIN technologies t ON t.id = r.tech_entry_id
      WHERE r.urgency = 'Action Required'
      ORDER BY r.risk_score DESC
      LIMIT 10
    `);

    const recentAdditions = queryAll(`
      SELECT id, name, slug, domain, maturity, first_cataloged
      FROM technologies
      ORDER BY first_cataloged DESC
      LIMIT 10
    `);

    const avgRiskByDomain = queryAll(`
      SELECT t.domain, ROUND(AVG(r.risk_score), 1) as avg_risk
      FROM technologies t
      JOIN risk_assessments r ON r.tech_entry_id = t.id
      GROUP BY t.domain
      ORDER BY avg_risk DESC
    `);

    res.json({
      data: {
        totalTechnologies: totalTech ? totalTech.count : 0,
        byDomain,
        byMaturity,
        byRiskScore,
        byUrgency,
        actionRequired,
        recentAdditions,
        avgRiskByDomain
      }
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
