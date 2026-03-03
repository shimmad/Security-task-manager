# Security Task Manager API

REST API built with a security-first mindset as part of my cybersecurity learning path.
A personal task manager where you register, log in, and manage your own tasks in a secure environment.
The goal was not just\nto build something that works, but to handle threats deliberately and document every decision.

---

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** SQLite (better-sqlite3)
- **Auth:** JWT + bcrypt
- **Security:** Helmet, express-rate-limit, express-validator

---

## Security Features

- Password hashing with bcrypt (12 salt rounds)
- JWT authentication with 1h expiry
- Rate limiting on auth endpoints (brute-force prevention)
- Per-user data isolation (IDOR prevention)
- Input validation and HTML sanitization
- Secure HTTP headers via Helmet
- No secrets in source code — environment variables only

For the full threat model and security decisions → [SECURITY.md](./SECURITY.md)

---

## Project Structure
```
src/
├── config/         # Database connection and table creation
├── middleware/     # JWT verification, rate limiting, sanitization
├── routes/         # Endpoint definitions and validation rules
├── controllers/    # Business logic
├── models/         # Database queries
└── app.js          # Express setup and global middleware
```

---

## Getting Started

**1. Clone and install:**
```bash
git clone https://github.com/shimmad/security-task-manager
cd security-task-manager
npm install
```

**2. Configure environment:**
```bash
cp .env.example .env
# Edit .env and set your own JWT_SECRET
```

**3. Run:**
```bash
npm run dev
```

---

## API Endpoints

### Auth
| Method | Endpoint | Description | Auth required |
|---|---|---|---|
| POST | /api/auth/register | Create account | No |
| POST | /api/auth/login | Login, returns JWT | No |

### Tasks
| Method | Endpoint | Description | Auth required |
|---|---|---|---|
| GET | /api/tasks | Get your tasks | Yes |
| POST | /api/tasks | Create a task | Yes |
| PUT | /api/tasks/:id | Update a task | Yes |
| DELETE | /api/tasks/:id | Delete a task | Yes |

---

## Example Usage

**Register:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"shimma","email":"shimma@test.com","password":"Test1234"}'
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"shimma@test.com","password":"Test1234"}'
```

**Create a task (with token):**
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your_token>" \
  -d '{"title":"My task","priority":"high"}'
```

---

## What I Learned

This project taught me that security is not a feature you add at the end.
Decisions like using prepared statements, filtering by user_id on every query,
or returning generic error messages on login — each one exists to close a
specific attack vector.

I also learned to document limitations honestly. A JWT blacklist, Redis-backed
rate limiting, and proper XSS sanitization would be needed before this goes
anywhere near production.

---

## Author

**Shimma** — Técnica en Programación (UTN) | Learning Cybersecurity
