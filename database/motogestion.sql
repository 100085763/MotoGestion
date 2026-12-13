CREATE DATABASE IF NOT EXISTS motogestion
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE motogestion;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(80) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS clientes (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  cedula VARCHAR(30) NOT NULL UNIQUE,
  telefono VARCHAR(20) NOT NULL,
  correo VARCHAR(150) NOT NULL,
  direccion VARCHAR(250) NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_clientes_nombre (nombre)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS motocicletas (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  cliente_id INT UNSIGNED NOT NULL,
  placa VARCHAR(20) NOT NULL UNIQUE,
  numero_chasis VARCHAR(50) NOT NULL UNIQUE,
  marca VARCHAR(80) NOT NULL,
  modelo VARCHAR(80) NOT NULL,
  anio SMALLINT UNSIGNED NULL,
  color VARCHAR(50) NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_motocicletas_cliente FOREIGN KEY (cliente_id) REFERENCES clientes(id),
  INDEX idx_motocicletas_cliente (cliente_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ordenes (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  motocicleta_id INT UNSIGNED NOT NULL,
  descripcion_problema TEXT NOT NULL,
  fecha_entrada DATE NOT NULL,
  estado ENUM('Pendiente', 'En diagnóstico', 'En reparación', 'Esperando repuesto', 'Finalizada', 'Entregada') NOT NULL DEFAULT 'Pendiente',
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_ordenes_motocicleta FOREIGN KEY (motocicleta_id) REFERENCES motocicletas(id),
  INDEX idx_ordenes_motocicleta (motocicleta_id),
  INDEX idx_ordenes_estado (estado)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cambios_estado (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  orden_id INT UNSIGNED NOT NULL,
  estado ENUM('Pendiente', 'En diagnóstico', 'En reparación', 'Esperando repuesto', 'Finalizada', 'Entregada') NOT NULL,
  fecha_cambio TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_cambios_estado_orden FOREIGN KEY (orden_id) REFERENCES ordenes(id) ON DELETE CASCADE,
  INDEX idx_cambios_estado_orden (orden_id, fecha_cambio)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS trabajos (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  orden_id INT UNSIGNED NOT NULL,
  descripcion VARCHAR(500) NOT NULL,
  costo DECIMAL(10,2) NOT NULL DEFAULT 0,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_trabajos_orden FOREIGN KEY (orden_id) REFERENCES ordenes(id) ON DELETE CASCADE,
  INDEX idx_trabajos_orden (orden_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS repuestos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  codigo VARCHAR(60) NOT NULL UNIQUE,
  descripcion VARCHAR(300) NULL,
  precio DECIMAL(10,2) NOT NULL DEFAULT 0,
  existencias INT UNSIGNED NOT NULL DEFAULT 0,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS orden_repuestos (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  orden_id INT UNSIGNED NOT NULL,
  repuesto_id INT UNSIGNED NOT NULL,
  cantidad INT UNSIGNED NOT NULL,
  costo_unitario DECIMAL(10,2) NOT NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_orden_repuestos_orden FOREIGN KEY (orden_id) REFERENCES ordenes(id) ON DELETE CASCADE,
  CONSTRAINT fk_orden_repuestos_repuesto FOREIGN KEY (repuesto_id) REFERENCES repuestos(id),
  INDEX idx_orden_repuestos_orden (orden_id)
) ENGINE=InnoDB;
