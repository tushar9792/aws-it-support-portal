# HelpDesk IT Support Portal

A beginner-friendly dynamic website built with HTML, CSS, JavaScript, Node.js, Express and SQLite.

## Run locally

Requirements: Node.js 20 or newer, npm, and build tools required by `better-sqlite3`.

```bash
npm install
npm start
```

Open http://localhost:3000

## Features

- Submit support tickets
- List tickets from SQLite
- Update ticket status
- Live ticket summary counts
- Basic input validation and HTML escaping

## Important deployment notes

This is a learning/demo application. It has no login or role-based access control, so do not expose it publicly with real or sensitive support-ticket information. Add authentication, authorization, HTTPS, backups and production hardening before real use.

The SQLite database is stored in `tickets.db` in the application directory. Keep that directory persistent and back up the database file.
