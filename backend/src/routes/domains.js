const express = require('express');
const router = express.Router();
const { queryAll } = require('../db');

// GET /api/domains — Domain taxonomy tree
router.get('/', (req, res, next) => {
  try {
    const domains = queryAll(`
      SELECT DISTINCT domain, subdomain, COUNT(*) as tech_count
      FROM technologies
      GROUP BY domain, subdomain
      ORDER BY domain, subdomain
    `);

    // Build tree structure
    const tree = {};
    domains.forEach(row => {
      if (!tree[row.domain]) {
        tree[row.domain] = { name: row.domain, subdomains: [], totalCount: 0 };
      }
      tree[row.domain].subdomains.push({
        name: row.subdomain,
        count: row.tech_count
      });
      tree[row.domain].totalCount += row.tech_count;
    });

    res.json({ data: Object.values(tree) });
  } catch (err) {
    next(err);
  }
});

// GET /api/domains/insurance-lines
router.get('/insurance-lines', (req, res, next) => {
  try {
    const insuranceLines = [
      'Cyber Liability',
      'Professional Liability / E&O',
      'Directors & Officers (D&O)',
      'Product Liability',
      'Property Insurance',
      'General Liability',
      'Workers\' Compensation',
      'Environmental Liability',
      'Technology E&O',
      'Media Liability'
    ];

    res.json({ data: insuranceLines });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
