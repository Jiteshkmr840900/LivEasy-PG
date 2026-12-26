# LivEasy PG  — Real-Time Full-Stack PG Room Rent System

Built with **React (Vite)** + **Spring Boot 3 (Java 21)** + **SQL (MySQL 8.0 / optional H2)** + **Server-Sent Events (SSE) Real-Time Updates**.

- **Zero hardcoded data:** Starts with a clean SQL database. All PG properties, rooms, beds, tenants, payments, bookings, complaints, users, and weekly food menu are created live through the UI and stored in SQL.
- **Real-time updates (`/api/stream`):** Every change (add PG/room, book bed, approve tenant, mark rent paid, update complaint, edit food menu) automatically pushes a live SSE update to all connected tabs/browsers with no page refresh.

## 1. Run Spring Boot Backend (`:8080`)

### MySQL 8.0 (Default)
Check username/password in `backend/src/main/resources/application.properties` (default `root` / `root`). Tables auto-create via JPA (`schema-mysql.sql` is also included for manual MySQL Workbench use).

```powershell
cd C:\Users\jites\OneDrive\Desktop\Antigravity\Project\backend
mvn spring-boot:run
```

### Quick Test (Embedded SQL H2)
```powershell
cd C:\Users\jites\OneDrive\Desktop\Antigravity\Project\backend
mvn spring-boot:run "-Dspring-boot.run.profiles=h2"
```

## 2. Run React Frontend (`:5173`)

```powershell
cd C:\Users\jites\OneDrive\Desktop\Antigravity\Project\frontend
npm install
npm run dev
```

Open **http://localhost:5173/**. The top navbar badge shows **Live** when real-time SSE sync is connected.

## 3. Getting Started (Fresh Empty Database)

1. Click **Login / Register** → **Register** → select **PG Owner** and create your real owner account.
2. Open **Owner Dashboard** → add your **PG Property**, **Rooms & Beds**, and **Weekly Food Menu**.
3. Open a second tab as **Guest View** — your new PG & rooms appear immediately in real time!
4. Register a **User / Tenant** account to book a bed (login is mandatory for booking) and watch it pop up live inside the Owner Dashboard → **Bookings**.

## Main REST & Real-Time API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/stream` | Real-time SSE event stream |
| `GET` | `/api/bootstrap` | Load all live SQL data |
| `POST` | `/api/auth/register` | Register `USER` or `OWNER` (salted SHA-256 hash) |
| `POST` | `/api/auth/login` | Login |
| `GET` / `PUT` | `/api/auth/users/{id}` | Fetch / update user profile |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/properties` | Manage PG properties |
| `GET` / `POST` / `DELETE` | `/api/rooms` | Manage rooms & beds |
| `GET` / `POST` / `PATCH` | `/api/tenants` | Onboard, verify KYC, check-out tenants |
| `GET` / `POST` / `PATCH` | `/api/payments` | Generate monthly rent & mark paid |
| `GET` / `POST` / `PATCH` | `/api/bookings` | Book room (login required), approve/reject |
| `GET` / `POST` / `PATCH` | `/api/complaints` | Raise & resolve maintenance tickets |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/menu` | Manage live weekly food menu |
