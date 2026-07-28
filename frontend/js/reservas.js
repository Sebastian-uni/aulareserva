const API_URL = 'http://localhost:3000';

const listaReservas = document.getElementById('lista-reservas');

// Cargar todas las reservas al abrir la página
async function cargarReservas() {
  try {
    const respuesta = await fetch(`${API_URL}/reservas`);
    const reservas = await respuesta.json();

    if (reservas.length === 0) {
      listaReservas.innerHTML = '<p>No tienes reservas registradas.</p>';
      return;
    }

    listaReservas.innerHTML = '';
    reservas.forEach(reserva => {
      const fecha = new Date(reserva.fecha).toLocaleDateString('es-CO');

      const tarjeta = document.createElement('div');
      tarjeta.className = 'tarjeta';
      tarjeta.innerHTML = `
        <strong>${reserva.sala}</strong> (${reserva.ubicacion})<br>
        Estudiante: ${reserva.nombre_estudiante}<br>
        Fecha: ${fecha} | Hora: ${reserva.hora_inicio} - ${reserva.hora_fin}<br><br>
        <button class="boton boton-cancelar" onclick="cancelarReserva(${reserva.id_reserva})">Cancelar</button>
      `;
      listaReservas.appendChild(tarjeta);
    });
  } catch (error) {
    listaReservas.innerHTML = '<p>Error al cargar las reservas. Verifica que el servidor esté activo.</p>';
    console.error(error);
  }
}

// Cancelar una reserva
async function cancelarReserva(id) {
  const confirmar = confirm('¿Seguro que deseas cancelar esta reserva?');
  if (!confirmar) return;

  try {
    const respuesta = await fetch(`${API_URL}/reservas/${id}`, {
      method: 'DELETE'
    });

    const resultado = await respuesta.json();

    if (respuesta.ok) {
      alert('Reserva cancelada exitosamente.');
      cargarReservas(); // recargar la lista
    } else {
      alert(resultado.error || 'Error al cancelar la reserva.');
    }
  } catch (error) {
    alert('Error de conexión con el servidor.');
    console.error(error);
  }
}

cargarReservas();