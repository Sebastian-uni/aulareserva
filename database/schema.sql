CREATE DATABASE IF NOT EXISTS aulareserva;
USE aulareserva;

CREATE TABLE salas (
  id_sala INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL,
  capacidad INT NOT NULL,
  ubicacion VARCHAR(100)
);

CREATE TABLE reservas (
  id_reserva INT AUTO_INCREMENT PRIMARY KEY,
  id_sala INT NOT NULL,
  nombre_estudiante VARCHAR(100) NOT NULL,
  fecha DATE NOT NULL,
  hora_inicio TIME NOT NULL,
  hora_fin TIME NOT NULL,
  FOREIGN KEY (id_sala) REFERENCES salas(id_sala)
);

-- Datos de prueba (según alcance: no se conecta a datos reales de la universidad)
INSERT INTO salas (nombre, capacidad, ubicacion) VALUES
('Sala 101', 4, 'Bloque A - Piso 1'),
('Sala 102', 6, 'Bloque A - Piso 1'),
('Sala 103', 2, 'Bloque A - Piso 2');