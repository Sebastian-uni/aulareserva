const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /reservas - Visualizar todas las reservas
router.get('/', (req, res) => {
  const query = `
    SELECT r.id_reserva, r.id_sala, r.nombre_estudiante, r.fecha, r.hora_inicio, r.hora_fin,
           s.nombre AS sala, s.ubicacion
    FROM reservas r
    JOIN salas s ON r.id_sala = s.id_sala
  `;

  db.query(query, (err, resultados) => {
    if (err) {
      console.error('Error al consultar reservas:', err.message);
      return res.status(500).json({ error: 'Error al consultar las reservas' });
    }
    res.json(resultados);
  });
});

// POST /reservas - Crear una nueva reserva
router.post('/', (req, res) => {
  const { id_sala, nombre_estudiante, fecha, hora_inicio, hora_fin } = req.body;

  if (!id_sala || !nombre_estudiante || !fecha || !hora_inicio || !hora_fin) {
    return res.status(400).json({ error: 'Faltan datos obligatorios para la reserva' });
  }

  // Validar que no exista traslape de horario para la misma sala y fecha
  const queryValidacion = `
    SELECT * FROM reservas
    WHERE id_sala = ? AND fecha = ?
    AND (
      (hora_inicio < ? AND hora_fin > ?) OR
      (hora_inicio >= ? AND hora_inicio < ?)
    )
  `;

  db.query(
    queryValidacion,
    [id_sala, fecha, hora_fin, hora_inicio, hora_inicio, hora_fin],
    (err, conflictos) => {
      if (err) {
        console.error('Error al validar horario:', err.message);
        return res.status(500).json({ error: 'Error al validar disponibilidad' });
      }

      if (conflictos.length > 0) {
        return res.status(409).json({ error: 'La sala ya está reservada en ese horario' });
      }

      const queryInsertar = `
        INSERT INTO reservas (id_sala, nombre_estudiante, fecha, hora_inicio, hora_fin)
        VALUES (?, ?, ?, ?, ?)
      `;

      db.query(
        queryInsertar,
        [id_sala, nombre_estudiante, fecha, hora_inicio, hora_fin],
        (err, resultado) => {
          if (err) {
            console.error('Error al crear reserva:', err.message);
            return res.status(500).json({ error: 'Error al crear la reserva' });
          }
          res.status(201).json({ mensaje: 'Reserva creada exitosamente', id_reserva: resultado.insertId });
        }
      );
    }
  );
});

// DELETE /reservas/:id - Cancelar una reserva
router.delete('/:id', (req, res) => {
  const { id } = req.params;

  const query = 'DELETE FROM reservas WHERE id_reserva = ?';

  db.query(query, [id], (err, resultado) => {
    if (err) {
      console.error('Error al cancelar reserva:', err.message);
      return res.status(500).json({ error: 'Error al cancelar la reserva' });
    }

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ error: 'Reserva no encontrada' });
    }

    res.json({ mensaje: 'Reserva cancelada exitosamente' });
  });
});

// PUT /reservas/:id - Editar una reserva existente
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { id_sala, nombre_estudiante, fecha, hora_inicio, hora_fin } = req.body;

  if (!id_sala || !nombre_estudiante || !fecha || !hora_inicio || !hora_fin) {
    return res.status(400).json({ error: 'Faltan datos obligatorios para editar la reserva' });
  }

  // Validar que no exista traslape con OTRA reserva (excluyendo la que se está editando)
  const queryValidacion = `
    SELECT * FROM reservas
    WHERE id_sala = ? AND fecha = ? AND id_reserva != ?
    AND (
      (hora_inicio < ? AND hora_fin > ?) OR
      (hora_inicio >= ? AND hora_inicio < ?)
    )
  `;

  db.query(
    queryValidacion,
    [id_sala, fecha, id, hora_fin, hora_inicio, hora_inicio, hora_fin],
    (err, conflictos) => {
      if (err) {
        console.error('Error al validar horario:', err.message);
        return res.status(500).json({ error: 'Error al validar disponibilidad' });
      }

      if (conflictos.length > 0) {
        return res.status(409).json({ error: 'La sala ya está reservada en ese horario' });
      }

      const queryActualizar = `
        UPDATE reservas
        SET id_sala = ?, nombre_estudiante = ?, fecha = ?, hora_inicio = ?, hora_fin = ?
        WHERE id_reserva = ?
      `;

      db.query(
        queryActualizar,
        [id_sala, nombre_estudiante, fecha, hora_inicio, hora_fin, id],
        (err, resultado) => {
          if (err) {
            console.error('Error al editar reserva:', err.message);
            return res.status(500).json({ error: 'Error al editar la reserva' });
          }

          if (resultado.affectedRows === 0) {
            return res.status(404).json({ error: 'Reserva no encontrada' });
          }

          res.json({ mensaje: 'Reserva actualizada exitosamente' });
        }
      );
    }
  );
});

module.exports = router;