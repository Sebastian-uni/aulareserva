const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /salas - Consultar todas las salas disponibles
router.get('/', (req, res) => {
  const query = 'SELECT * FROM salas';

  db.query(query, (err, resultados) => {
    if (err) {
      console.error('Error al consultar salas:', err.message);
      return res.status(500).json({ error: 'Error al consultar las salas' });
    }
    res.json(resultados);
  });
});

module.exports = router;