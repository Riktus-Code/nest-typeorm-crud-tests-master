# nest-typeorm-crud (MySQL)

Demo CRUD con **NestJS 11 + TypeORM 0.3** y dos entidades:

- `Fabricante` (1) —— (N) `Producto`

## Requisitos

- Node.js 18+ (recomendado Node 20+)
- MySQL 8 (o Docker)

## Opción A) Arrancar MySQL con Docker Compose (recomendado)

```bash
docker compose up -d
```

## Opción B) MySQL local

Crea una BD y un usuario (por ejemplo):

- BD: `nest_typeorm_crud`
- Usuario: `app`
- Password: `app`

## Arranque de la API

```bash
cp .env.example .env
npm install
npm run start:dev
```

- API: `http://localhost:3000`
- Swagger UI: `http://localhost:3000/api`

## Endpoints

### Fabricantes
- `POST /fabricantes`
- `GET /fabricantes`
- `GET /fabricantes/:id`
- `PATCH /fabricantes/:id`
- `DELETE /fabricantes/:id`

### Productos
- `POST /productos`
- `GET /productos`
- `GET /productos/:id`
- `PATCH /productos/:id`
- `DELETE /productos/:id`

## Notas

- Configuración en `src/app.module.ts` leyendo variables de entorno.
- `synchronize` está habilitado para demo. En producción, usa migraciones.

## Tests

### Unit tests (controller + service)

```bash
npm test
```

### E2E tests (API completa + MySQL real)

Requiere **Docker** (usa `testcontainers` para levantar un MySQL efímero).

```bash
npm run test:e2e
```
