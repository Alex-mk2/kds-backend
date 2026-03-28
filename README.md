# Kitchen Display System (KDS) & POS Simulator

---

## 1. Descripción General
Este proyecto es una solución Full Stack que simula el ecosistema tecnológico de un restaurante de comida rápida. Está compuesto por un Terminal de Punto de Venta (POS) para la toma de pedidos y un Sistema de Visualización de Cocina (KDS) para la gestión del flujo de trabajo de los cocineros.

El sistema garantiza la persistencia de datos, la gestión de estados en tiempo real mediante técnicas de polling y la aplicación de reglas de negocio estrictas, como el procesamiento en formato FIFO (First In, First Out).

---

## 2. Arquitectura del Sistema
El proyecto sigue una arquitectura cliente-servidor tradicional, separando claramente las responsabilidades:

- **Frontend (Cliente):** Aplicación Single Page Application (SPA) responsable de la interfaz de usuario, la validación de entrada de datos y la comunicación periódica con el servidor.
- **Backend (Servidor):** API RESTful que centraliza la lógica de negocio, gestiona el ciclo de vida de cada ticket de orden y maneja las transformaciones de datos utilizando el patrón DTO.
- **Base de Datos:** Sistema relacional para garantizar la integridad referencial entre las órdenes y sus respectivos ítems.

---

## 3. Tecnologías Utilizadas

### Frontend
- Framework: React 18
- Lenguaje: TypeScript
- Estilos: Tailwind CSS
- Enrutamiento: React Router DOM
- Herramienta de Construcción: Vite

### Backend
- Framework: Spring Boot (Java)
- Acceso a Datos: Spring Data JPA / Hibernate
- Base de Datos: MySQL
- Patrones de Diseño: DTO, Repository, Controller-Service

---

## 4. Funcionalidades Principales

### Terminal POS Interactivo
- Selección dinámica de productos mediante un catálogo en pantalla.
- Gestión de estado local para el carrito de compras (cálculo de totales).
- Asignación de variables logísticas por ticket (Origen y Destino).

### Monitor KDS (Cocina)
- Sincronización automatizada con el servidor (Polling).
- Segmentación de órdenes en columnas de flujo de trabajo ("En Preparación" y "Listo").
- Desglose detallado de ítems por orden.

---

## 5. Instrucciones de Ejecución

### Backend (Spring Boot)
1. Configurar las credenciales de la base de datos en `application.properties`:
   ```properties
   spring.datasource.url=jdbc:mysql
   spring.datasource.username
   spring.datasource.password
   spring.jpa.hibernate.ddl-auto