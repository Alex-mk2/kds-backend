# KDS & POS: pedidos en tiempo real con Spring Boot, React y WebSockets

Simulador del flujo de un restaurante de comida rápida: la **caja (POS)** toma pedidos, la **cocina (KDS, Kitchen Display System)** los ve al instante y la **pantalla del cliente** avisa cuando están listos. Las pantallas se sincronizan por **WebSockets (STOMP sobre SockJS)**, sin recargar ni consultar cada cierto tiempo.

Es un proyecto personal de práctica full stack. El menú de ejemplo es ficticio y se carga solo al iniciar.

## Cómo funciona

```
Caja (POS) ──POST /api/v1/ordenes──▶ Backend Spring Boot ──▶ MySQL
                                          │
                                          └── publica en /topic/ordenes (WebSocket)
                                                   ├──▶ Cocina (KDS)
                                                   └──▶ Pantalla del cliente
```

1. En `/caja` se arma el pedido (productos, cantidades, origen `LOCAL` o `APP`, destino `COMEDOR` o `LLEVAR`). El backend lo guarda como **Pendiente** y lo publica en el canal `/topic/ordenes`.
2. En `/cocina` la orden aparece en vivo; al terminarla pasa a **Listo**.
3. En `/pantalla` el cliente ve el estado en tiempo real y suena un aviso cuando su orden queda **Listo**.
4. Al **Entregado**, la orden suma al panel de `/admin` (ventas, tickets completados y en proceso), que permite exportar un **reporte de ventas a Excel**.

## Stack

| Capa | Tecnología |
|---|---|
| Backend | Java · Spring Boot · Spring Web · Spring Data JPA (Hibernate) · Spring WebSocket (STOMP) · MySQL · patrón DTO con mappers |
| Frontend | React 19 · TypeScript · Vite · Tailwind CSS · React Router · Axios · `@stomp/stompjs` + SockJS · SheetJS (exportación a Excel) |
| Móvil | Capacitor: el mismo frontend empaquetado como app Android |

## API

| Método | Ruta | Descripción |
|---|---|---|
| POST · GET | `/api/v1/ordenes` | Crear una orden (notifica por WebSocket) · listar |
| GET · DELETE | `/api/v1/ordenes/{id}` | Obtener · eliminar |
| PUT | `/api/v1/ordenes/{id}/estado` | Cambiar el estado de la orden (notifica por WebSocket) |
| POST · GET | `/api/v1/ordenes/{ordenId}/items` | Agregar un ítem · listar los ítems de la orden |
| GET · PUT · DELETE | `/api/v1/ordenes/{ordenId}/items/{itemId}` | Obtener · modificar · eliminar un ítem |
| GET | `/api/v1/productos` | Menú |
| WebSocket | `/kds-websocket` | Endpoint STOMP; los clientes se suscriben a `/topic/ordenes` |

## Cómo ejecutarlo

Requisitos: JDK 17 o superior, una versión reciente de Node.js y MySQL con una base `sistema_kds`.

**Backend** (puerto 8090):

```bash
cd backend-kds
export DB_PASSWORD=<tu contraseña de MySQL>
# opcionales: DB_URL (por defecto jdbc:mysql://localhost:3306/sistema_kds) y DB_USERNAME (por defecto root)
./mvnw spring-boot:run
```

**Frontend** (Vite):

```bash
cd kds-frontend
echo "VITE_API_URL=http://localhost:8090/api/v1" > .env
npm install
npm run dev
```

Rutas: `/` (selector) · `/caja` · `/cocina` · `/pantalla` · `/admin`.

## Limitaciones conocidas

Es un prototipo: no está pensado para producción.

- **Sin autenticación.** Ninguna ruta de la API ni de las pantallas pide login, y el endpoint WebSocket acepta cualquier origen (`setAllowedOriginPatterns("*")`).
- **El esquema se recrea al iniciar** (`ddl-auto=create`): cada arranque borra los datos.
- **El cierre de caja está incompleto:** `POST /api/v1/ordenes/cierre` responde con éxito, pero todavía no archiva las órdenes.
- **Pruebas mínimas:** solo la prueba de arranque del contexto de Spring; falta cubrir servicios y controladores.
- El broker de mensajes es el simple, en memoria: no escala a varias instancias.
