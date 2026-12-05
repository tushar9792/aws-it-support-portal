# HelpDesk IT Support Portal

Dynamic IT support portal built with HTML, CSS, JavaScript, Node.js, Express and PostgreSQL. Docker is not required.

## Version 2 features
- Admin-provisioned accounts only; there is no public registration.
- Roles: admin, employee and technician.
- bcrypt password hashing and database-backed sessions.
- Employees create tickets and see only their own requests.
- Technicians see assigned tickets and their own requests; support staff can update status.
- Admins view all tickets, create accounts, activate/deactivate users and assign technicians.
- Parameterized SQL, Helmet security headers, login rate limiting and request-size limits.

## Local setup
Requirements: Node.js 20+, PostgreSQL 14+ and npm.

Create a database and user:
```sql
CREATE USER helpdesk_user WITH PASSWORD 'use-a-strong-password';
CREATE DATABASE helpdesk OWNER helpdesk_user;
```
Copy `.env.example` to `.env`; set DATABASE_URL and a random SESSION_SECRET (32+ characters). Keep .env out of Git.
```bash
npm install
npm start
```
Tables are created automatically on startup. In a second terminal, export ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD and DATABASE_URL, then run:
```bash
npm run create-admin
```
Admin password must be at least 12 characters. Sign in at http://localhost:3000 and create staff accounts from User Management.

## AWS deployment plan (next lesson)
Run Node.js directly on EC2 under systemd; use Amazon RDS for PostgreSQL in private subnets; allow DB access only from the EC2 security group; put Nginx and HTTPS in front; keep secrets out of GitHub; enable encrypted RDS backups. Configure verified TLS using the current RDS CA bundle before production.

## Important security limits
This is a learning project, not an audited production service. Before real employee data, add CSRF protection, password reset/change, audit logs, stronger account lockout, automated tests and production review. Use HTTPS in production. Do not store real or sensitive data in this demo until then.
