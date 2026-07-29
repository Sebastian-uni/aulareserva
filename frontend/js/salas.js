const API_URL = 'http://localhost:3000';

const listaSalas = document.getElementById('lista-salas');
const formularioReserva = document.getElementById('formulario-reserva');
const formReserva = document.getElementById('form-reserva');
const mensajeReserva = document.getElementById('mensaje-reserva');

// Cargar salas disponibles, con filtro opcional de capacidad mínima
async function cargarSalas(capacidadMin = '') {
  try {
    const url = capacidadMin
      ? `${API_URL}/salas?capacidad_min=${capacidadMin}`
      : `${API_URL}/salas`;

    const respuesta = await fetch(url);
    const salas = await respuesta.json();

    listaSalas.innerHTML = '';

    if (salas.length === 0) {
      listaSalas.innerHTML = '<p>No hay salas que cumplan con ese filtro.</p>';
      return;
    }

    salas.forEach(sala => {
      const tarjeta = document.createElement('div');
      tarjeta.className = 'tarjeta';
      tarjeta.innerHTML = `
        <strong>${sala.nombre}</strong> (capacidad: ${sala.capacidad})<br>
        <small>${sala.ubicacion}</small><br><br>
        <button class="boton" onclick="mostrarFormulario(${sala.id_sala}, '${sala.nombre}')">Reservar</button>
      `;
      listaSalas.appendChild(tarjeta);
    });
  } catch (error) {
    listaSalas.innerHTML = '<p>Error al cargar las salas. Verifica que el servidor esté activo.</p>';
    console.error(error);
  }
}

// Mostrar formulario de reserva para la sala seleccionada
function mostrarFormulario(id_sala, nombreSala) {
  document.getElementById('id_sala').value = id_sala;
  document.getElementById('titulo-reserva').innerText = `Reservar: ${nombreSala}`;
  formularioReserva.style.display = 'block';
  mensajeReserva.innerText = '';
  formularioReserva.scrollIntoView({ behavior: 'smooth' });
}

// Enviar la reserva al backend
formReserva.addEventListener('submit', async (e) => {
  e.preventDefault();

  const datos = {
    id_sala: document.getElementById('id_sala').value,
    nombre_estudiante: document.getElementById('nombre_estudiante').value,
    fecha: document.getElementById('fecha').value,
    hora_inicio: document.getElementById('hora_inicio').value,
    hora_fin: document.getElementById('hora_fin').value
  };

  try {
    const respuesta = await fetch(`${API_URL}/reservas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    });

    const resultado = await respuesta.json();

    if (respuesta.ok) {
      mensajeReserva.style.color = 'green';
      mensajeReserva.innerText = 'Reserva creada exitosamente.';
      formReserva.reset();
    } else {
      mensajeReserva.style.color = 'red';
      mensajeReserva.innerText = resultado.error || 'Error al crear la reserva.';
    }
  } catch (error) {
    mensajeReserva.style.color = 'red';
    mensajeReserva.innerText = 'Error de conexión con el servidor.';
    console.error(error);
  }
});

document.getElementById('filtro-capacidad').addEventListener('change', (e) => {
  cargarSalas(e.target.value);
});

cargarSalas();