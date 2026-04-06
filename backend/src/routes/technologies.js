const express = require('express');
const router = express.Router();
const { queryAll, queryOne } = require('../db');

// GET /api/technologies — List with pagination, search, filter
router.get('/', (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      domain,
      maturity,
      search,
      sort = 'last_updated',
      order = 'desc'
    } = req.query;

    const offset = (page - 1) * limit;
    const conditions = [];
    const params = {};

    if (domain) {
      conditions.push("t.domain = $domain");
      params.$domain = domain;
    }
    if (maturity) {
      conditions.push("t.maturity = $maturity");
      params.$maturity = maturity;
    }
    if (search) {
      conditions.push("(t.name LIKE $search OR t.description LIKE $search OR t.tags LIKE $search)");
      params.$search = `%${search}%`;
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const allowedSorts = ['name', 'domain', 'maturity', 'first_cataloged', 'last_updated'];
    const sortCol = allowedSorts.includes(sort) ? sort : 'last_updated';
    const sortOrder = order === 'asc' ? 'ASC' : 'DESC';

    const countResult = queryOne(`SELECT COUNT(*) as total FROM technologies t ${where}`, params);
    const total = countResult ? countResult.total : 0;

    const technologies = queryAll(`
      SELECT t.*,
             (SELECT AVG(r.risk_score) FROM risk_assessments r WHERE r.tech_entry_id = t.id) as avg_risk_score,
             (SELECT r.urgency FROM risk_assessments r WHERE r.tech_entry_id = t.id ORDER BY r.risk_score DESC LIMIT 1) as highest_urgency
      FROM technologies t
      ${where}
      ORDER BY t.${sortCol} ${sortOrder}
      LIMIT $limit OFFSET $offset
    `, { ...params, $limit: Number(limit), $offset: Number(offset) });

    res.json({
      data: technologies,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/technologies/search?q=
router.get('/search', (req, res, next) => {
  try {
    const { q, limit = 10 } = req.query;

    if (!q) {
      return res.json({ data: [] });
    }

    const results = queryAll(`
      SELECT id, name, slug, domain, subdomain, maturity
      FROM technologies
      WHERE name LIKE $q OR description LIKE $q OR tags LIKE $q
      LIMIT $limit
    `, { $q: `%${q}%`, $limit: Number(limit) });

    res.json({ data: results });
  } catch (err) {
    next(err);
  }
});

// GET /api/technologies/:slug — Detail with linked assessments
router.get('/:slug', (req, res, next) => {
  try {
    const { slug } = req.params;

    const tech = queryOne('SELECT * FROM technologies WHERE slug = $slug', { $slug: slug });
    if (!tech) {
      return res.status(404).json({ error: { message: 'Technology not found', status: 404 } });
    }

    const assessments = queryAll(
      'SELECT * FROM risk_assessments WHERE tech_entry_id = $id ORDER BY risk_score DESC',
      { $id: tech.id }
    );

    res.json({ data: { ...tech, risk_assessments: assessments } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
