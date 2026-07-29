const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /salas - Consultar salas, con filtro opcional por capacidad mínima
router.get('/', (req, res) => {
  const { capacidad_min } = req.query;

  let query = 'SELECT * FROM salas';
  const params = [];

  if (capacidad_min) {
    query += ' WHERE capacidad >= ?';
    params.push(capacidad_min);
  }

  db.query(query, params, (err, resultados) => {
    if (err) {
      console.error('Error al consultar salas:', err.message);
      return res.status(500).json({ error: 'Error al consultar las salas' });
    }
    res.json(resultados);
  });
});

module.exports = router;