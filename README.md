Kitchen Display System (KDS) & POS Simulator
Descripción General
Este proyecto es una solución Full Stack que simula el ecosistema tecnológico de un restaurante de comida rápida. Está compuesto por un Terminal de Punto de Venta (POS) para la toma de pedidos y un Sistema de Visualización de Cocina (KDS) para la gestión del flujo de trabajo de los cocineros.

El sistema garantiza la persistencia de datos, la gestión de estados en tiempo real mediante técnicas de polling y la aplicación de reglas de negocio estrictas, como el procesamiento en formato FIFO (First In, First Out) y la categorización logística de las órdenes.

Arquitectura del Sistema
El proyecto sigue una arquitectura cliente-servidor tradicional, separando claramente las responsabilidades:

Frontend (Cliente): Aplicación Single Page Application (SPA) responsable de la interfaz de usuario, la validación de entrada de datos (carrito de compras) y la comunicación periódica con el servidor para mantener sincronizadas las pantallas de la cocina.

Backend (Servidor): API RESTful que centraliza la lógica de negocio, gestiona el ciclo de vida de cada ticket de orden y maneja las transformaciones de datos entre la capa de red y la capa de persistencia utilizando el patrón DTO (Data Transfer Object).

Base de Datos: Sistema relacional para garantizar la integridad referencial entre las órdenes generales y sus respectivos ítems (productos).

Tecnologías Utilizadas
Frontend
Librería Principal: React 18

Lenguaje: TypeScript (Tipado estricto e interfaces de contrato)

Estilos: Tailwind CSS

Enrutamiento: React Router DOM

Herramientas de Construcción: Vite

Notificaciones: React Toastify

Backend
Framework: Spring Boot (Java)

Acceso a Datos: Spring Data JPA / Hibernate

Base de Datos: MySQL

Patrones de Diseño: DTO, Repository, Controller-Service-Repository

Funcionalidades Principales
Terminal POS Interactivo:

Selección dinámica de productos mediante un catálogo en pantalla.

Gestión de estado local para el carrito de compras (acumulación de cantidades y cálculo de totales).

Asignación de variables logísticas por ticket (Origen: Local/App, Destino: Comedor/Llevar).

Monitor KDS (Kitchen Display System):

Sincronización automatizada con el servidor mediante intervalos controlados (Polling).

Segmentación de órdenes en columnas de flujo de trabajo ("En Preparación" y "Listo para Retirar").

Desglose detallado de ítems por orden para facilitar el ensamblaje en cocina.

Indicadores visuales condicionales basados en las reglas de logística de la orden.

Gestión del Ciclo de Vida de la Orden:

Transiciones de estado unidireccionales: Pendiente -> Listo -> Entregado.

Limpieza automática del monitor visual una vez que el ticket alcanza su estado final.

Instrucciones de Instalación y Ejecución
Requisitos Previos
Node.js (v16 o superior)

Java Development Kit (JDK 17 o superior)

MySQL Server (v8 o superior)

Maven

Configuración del Backend (Spring Boot)
Clonar el repositorio.

Navegar al directorio del backend.

Configurar las credenciales de la base de datos en el archivo application.properties:

Properties
spring.datasource.url=jdbc:mysql://localhost:3306/nombre_tu_base_datos
spring.datasource.username=tu_usuario
spring.datasource.password=${DB_PASSWORD}
spring.jpa.hibernate.ddl-auto=update
Ejecutar la aplicación mediante Maven o el IDE de preferencia. El servidor se levantará por defecto en el puerto 8090.

Configuración del Frontend (React/Vite)
Navegar al directorio del frontend.

Instalar las dependencias del proyecto:

Bash
npm install
Verificar que la URL de la API en src/services/api.ts apunte correctamente al servidor local (ej. http://localhost:8090/api/v1/ordenes).

Iniciar el servidor de desarrollo:

Bash
npm run dev
Acceder a la aplicación a través del navegador web en la ruta proporcionada por Vite (usualmente http://localhost:5173).