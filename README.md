# Phishing Simulator Tracker

Full-stack phishing simulation management platform.

| Layer    | Tech                              |
|----------|-----------------------------------|
| Frontend | React 19 + Vite 8 + Tailwind v4   |
| Backend  | Spring Boot 3.2 + JPA + Flyway    |
| Database | PostgreSQL 16                     |
| Docs     | SpringDoc OpenAPI (Swagger UI)    |

---

## Quick start (Docker — recommended)

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running

### Steps

```bash
# 1. Clone
git clone <repo-url>
cd Internship-project

# 2. Create your .env from the example
cp .env.example .env
# Edit .env and change the passwords before running

# 3. Build and start all services
docker-compose up --build

# 4. Open the app
#    Frontend  → http://localhost
#    API docs  → http://localhost:9090/swagger-ui.html
#    API JSON  → http://localhost:9090/v3/api-docs
```

Default login (set in `.env`):
- Email: `admin@test.com`
- Password: `1234` (or whatever you set in `.env`)

### Stop
```bash
docker-compose down          # stop containers, keep DB data
docker-compose down -v       # stop containers AND delete DB volume
```

---

## Local development (without Docker)

### Prerequisites
- Java 17+
- Maven 3.9+
- Node.js 20+
- PostgreSQL 16 running locally

### Backend

```bash
cd backend

# Copy and configure properties
cp src/main/resources/application.properties.example \
   src/main/resources/application.properties
# Edit application.properties with your DB credentials

./mvnw spring-boot:run
# Runs on http://localhost:9090
```

### Frontend

```bash
cd frontend

# Copy and configure env
cp .env.example .env.local
# Edit .env.local — set VITE_API_BASE_URL=http://localhost:9090

npm install
npm run dev
# Runs on http://localhost:5173
```

---

## Environment variables

Copy `.env.example` → `.env` and set:

| Variable           | Default              | Description                        |
|--------------------|----------------------|------------------------------------|
| `DB_NAME`          | `phishing_db`        | PostgreSQL database name           |
| `DB_USER`          | `postgres`           | PostgreSQL username                |
| `DB_PASSWORD`      | `root`               | PostgreSQL password — **change it**|
| `ADMIN_EMAIL`      | `admin@test.com`     | Login email                        |
| `ADMIN_PASSWORD`   | `1234`               | Login password — **change it**     |
| `CORS_ORIGIN`      | `http://localhost`   | Allowed frontend origin            |
| `VITE_API_BASE_URL`| `http://localhost:9090` | API base URL baked into frontend build |

---

## API endpoints

| Method | Path                  | Description              |
|--------|-----------------------|--------------------------|
| POST   | `/auth/login`         | Login, returns token     |
| GET    | `/users/all`          | Paginated user list      |
| POST   | `/users`              | Create user              |
| PUT    | `/users/{id}`         | Update user              |
| DELETE | `/users/{id}`         | Soft-delete user         |
| GET    | `/users/export`       | Download users as CSV    |
| POST   | `/users/upload`       | Bulk import from CSV     |
| GET    | `/users/stats`        | Dashboard KPI counts     |
| GET    | `/users/analytics`    | Registration chart data  |
| GET    | `/audit-logs`         | All audit log entries    |
| POST   | `/ai`                 | AI assistant             |

Full interactive docs: `http://localhost:9090/swagger-ui.html`

---

## Project structure

```
.
├── backend/                  # Spring Boot application
│   ├── src/main/java/...
│   ├── src/main/resources/
│   │   ├── application.properties.example
│   │   └── db/migration/     # Flyway SQL migrations
│   └── Dockerfile
├── frontend/                 # React + Vite application
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── context/
│   ├── .env.example
│   ├── nginx.conf
│   └── Dockerfile
├── .env.example              # Root env template for docker-compose
└── docker-compose.yml
```
