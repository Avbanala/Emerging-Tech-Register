const express = require('express');
const router = express.Router();
const { queryAll, queryOne } = require('../db');

// GET /api/risk-assessments — List with filters
router.get('/', (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      risk_score,
      urgency,
      risk_category,
      insurance_line,
      sort = 'risk_score',
      order = 'desc'
    } = req.query;

    const offset = (page - 1) * limit;
    const conditions = [];
    const params = {};

    if (risk_score) {
      conditions.push('r.risk_score = $risk_score');
      params.$risk_score = Number(risk_score);
    }
    if (urgency) {
      conditions.push('r.urgency = $urgency');
      params.$urgency = urgency;
    }
    if (risk_category) {
      conditions.push('r.risk_category = $risk_category');
      params.$risk_category = risk_category;
    }
    if (insurance_line) {
      conditions.push('r.affected_lines LIKE $insurance_line');
      params.$insurance_line = `%${insurance_line}%`;
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const allowedSorts = ['risk_score', 'urgency', 'assessed_date', 'risk_category'];
    const sortCol = allowedSorts.includes(sort) ? sort : 'risk_score';
    const sortOrder = order === 'asc' ? 'ASC' : 'DESC';

    const countResult = queryOne(`SELECT COUNT(*) as total FROM risk_assessments r ${where}`, params);
    const total = countResult ? countResult.total : 0;

    const assessments = queryAll(`
      SELECT r.*, t.name as tech_name, t.slug as tech_slug, t.domain as tech_domain
      FROM risk_assessments r
      JOIN technologies t ON t.id = r.tech_entry_id
      ${where}
      ORDER BY r.${sortCol} ${sortOrder}
      LIMIT $limit OFFSET $offset
    `, { ...params, $limit: Number(limit), $offset: Number(offset) });

    res.json({
      data: assessments,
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

// GET /api/risk-assessments/:id
router.get('/:id', (req, res, next) => {
  try {
    const assessment = queryOne(`
      SELECT r.*, t.name as tech_name, t.slug as tech_slug, t.domain as tech_domain
      FROM risk_assessments r
      JOIN technologies t ON t.id = r.tech_entry_id
      WHERE r.id = $id
    `, { $id: req.params.id });

    if (!assessment) {
      return res.status(404).json({ error: { message: 'Risk assessment not found', status: 404 } });
    }

    res.json({ data: assessment });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
