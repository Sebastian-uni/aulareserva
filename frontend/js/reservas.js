const API_URL = 'http://localhost:3000';

const listaReservas = document.getElementById('lista-reservas');
const formularioEdicion = document.getElementById('formulario-edicion');
const formEdicion = document.getElementById('form-edicion');
const mensajeEdicion = document.getElementById('mensaje-edicion');

let reservasCache = []; // guardamos las reservas cargadas para reutilizar sus datos al editar

// Cargar todas las reservas al abrir la página
async function cargarReservas() {
  try {
    const respuesta = await fetch(`${API_URL}/reservas`);
    const reservas = await respuesta.json();
    reservasCache = reservas;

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
        <button class="boton" onclick="mostrarEdicion(${reserva.id_reserva})">Editar</button>
        <button class="boton boton-cancelar" onclick="cancelarReserva(${reserva.id_reserva})">Cancelar</button>
      `;
      listaReservas.appendChild(tarjeta);
    });
  } catch (error) {
    listaReservas.innerHTML = '<p>Error al cargar las reservas. Verifica que el servidor esté activo.</p>';
    console.error(error);
  }
}

// Mostrar formulario de edición con los datos actuales de la reserva
function mostrarEdicion(id_reserva) {
  const reserva = reservasCache.find(r => r.id_reserva === id_reserva);
  if (!reserva) return;

  document.getElementById('edit_id_reserva').value = reserva.id_reserva;
  document.getElementById('edit_nombre_estudiante').value = reserva.nombre_estudiante;
  document.getElementById('edit_fecha').value = reserva.fecha.split('T')[0];
  document.getElementById('edit_hora_inicio').value = reserva.hora_inicio;
  document.getElementById('edit_hora_fin').value = reserva.hora_fin;

  formularioEdicion.style.display = 'block';
  mensajeEdicion.innerText = '';
  formularioEdicion.scrollIntoView({ behavior: 'smooth' });
}

// Enviar la edición al backend
formEdicion.addEventListener('submit', async (e) => {
  e.preventDefault();

  const id_reserva = document.getElementById('edit_id_reserva').value;
  const reservaOriginal = reservasCache.find(r => r.id_reserva == id_reserva);

  const datos = {
    id_sala: reservaOriginal.id_sala || reservaOriginal.id_sala_original, // ver nota abajo
    nombre_estudiante: document.getElementById('edit_nombre_estudiante').value,
    fecha: document.getElementById('edit_fecha').value,
    hora_inicio: document.getElementById('edit_hora_inicio').value,
    hora_fin: document.getElementById('edit_hora_fin').value
  };

  try {
    const respuesta = await fetch(`${API_URL}/reservas/${id_reserva}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    });

    const resultado = await respuesta.json();

    if (respuesta.ok) {
      mensajeEdicion.style.color = 'green';
      mensajeEdicion.innerText = 'Reserva actualizada exitosamente.';
      formularioEdicion.style.display = 'none';
      cargarReservas();
    } else {
      mensajeEdicion.style.color = 'red';
      mensajeEdicion.innerText = resultado.error || 'Error al actualizar la reserva.';
    }
  } catch (error) {
    mensajeEdicion.style.color = 'red';
    mensajeEdicion.innerText = 'Error de conexión con el servidor.';
    console.error(error);
  }
});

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
      cargarReservas();
    } else {
      alert(resultado.error || 'Error al cancelar la reserva.');
    }
  } catch (error) {
    alert('Error de conexión con el servidor.');
    console.error(error);
  }
}

cargarReservas();