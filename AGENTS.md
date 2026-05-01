# GatePass Frontend Agent Instructions

## System Context

You are building the frontend for **GatePass**, a single-estate visitor access management system.

The backend is already implemented and exposes REST APIs with JWT authentication.

Swagger docs:
http://localhost:3000/docs

Base API URL:
http://localhost:3000

---

## 🚫 Hard Constraints

- No multi-tenancy
- No estate_id
- No billing logic
- No subscriptions
- No payments
- No super-admin
- Do NOT invent API fields
- Do NOT guess endpoint shapes — always follow Swagger

---

## 🎯 Objective

Build a clean, secure, role-based UI that enables:

```txt
Admins to manage the estate
Residents to create visitor invites
Guards to verify access and log entries