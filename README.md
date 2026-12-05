# HelpDesk IT Support Portal

Role-based IT support portal built with HTML, CSS, JavaScript, Node.js, Express and PostgreSQL. The local environment runs entirely with Docker Compose; you do not need to install Node.js or PostgreSQL on the Windows host.

## Features

- Admin-provisioned accounts; no public registration.
- Roles: admin, employee and technician.
- bcrypt password hashing and PostgreSQL-backed sessions.
- Employees create tickets and see their own requests.
- Technicians see assigned tickets and their own requests.
- Admins view tickets, create accounts, activate/deactivate users and assign technicians.
- Parameterized SQL, Helmet security headers, login rate limiting and request-size limits.

## Requirements

- Docker Desktop for Windows, with the Docker Compose plugin.
- Git, to clone this repository.

No separate host installation of Node.js or PostgreSQL is required.

## Run locally with Docker Compose

1. Clone the repository and open its folder in PowerShell:

   ```powershell
   git clone https://github.com/tushar9792/aws-it-support-portal.git
   cd aws-it-support-portal
   ```

2. Create your local environment file:

   ```powershell
   Copy-Item .env.example .env
   notepad .env
   ```

3. In `.env`, set unique values for `POSTGRES_PASSWORD` and `SESSION_SECRET`. Use a long alphanumeric PostgreSQL password so it can safely be used in the connection URL. Set a unique `ADMIN_PASSWORD` with at least 12 characters. Do not commit `.env`.

4. Build and start the services:

   ```powershell
   docker compose up --build -d
   docker compose ps
   ```

5. Create the first administrator:

   ```powershell
   docker compose run --rm app npm run create-admin
   ```

   The one-off container reads `ADMIN_NAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`. The operation is safe to repeat for the same email; an existing account is not overwritten.

6. Open [http://localhost:8080](http://localhost:8080) and sign in with the administrator email and password from `.env`.

## Useful Docker commands

```powershell
# View service status
docker compose ps

# Follow application logs
docker compose logs -f app

# Follow database logs
docker compose logs -f db

# Stop services (database data is retained in the named volume)
docker compose down

# Start again
docker compose up -d

# Stop services AND delete the database volume (destructive)
docker compose down --volumes
```

## Load-balancing lab

Nginx is included as the entry point on port 8080. Initially, it proxies traffic to one HelpDesk application container. Its upstream is configured to resolve the Docker Compose `app` service dynamically, so we can later scale the app service and observe Nginx distribute requests across replicas.

After the single-instance app is working, we will practise scaling:

```powershell
docker compose up -d --scale app=2
docker compose ps
```

Then we will inspect Nginx routing, test multiple requests, stop one app replica and observe service recovery. The PostgreSQL service and its persistent volume are shared by all app replicas. All replicas use the same `SESSION_SECRET` and PostgreSQL session store so a login can be recognized by any replica.

## Architecture

- `nginx`: reverse proxy and learning load balancer; host port 8080.
- `app`: Node.js/Express application; internal port 3000.
- `db`: PostgreSQL 16; internal port 5432.
- `postgres_data`: named Docker volume for persistent database files.

The database is intentionally not published to a Windows host port. The app reaches it over the private Compose network using hostname `db`.

## AWS learning path

After the local Docker and Nginx labs, we will deploy containerized app instances to AWS and configure an AWS Application Load Balancer (ALB), health checks, security groups and a managed PostgreSQL database on Amazon RDS. We will compare the local Nginx load balancer with the managed AWS ALB.

## Security notes

This is a learning project, not an audited production service. Before storing real employee data, add CSRF protection, password reset/change, audit logs, stronger account lockout, automated tests and a production security review. Use HTTPS in production, rotate secrets and keep credentials out of GitHub. The local Compose configuration is for development and learning, not a production deployment template.
