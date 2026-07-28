const express = require('express');
const cors = require('cors');

const salasRoutes = require('./routes/salas');
const reservasRoutes = require('./routes/reservas');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Rutas
app.use('/salas', salasRoutes);
app.use('/reservas', reservasRoutes);

app.get('/', (req, res) => {
  res.send('API de AulaReserva funcionando correctamente');
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});