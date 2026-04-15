# Frontend Testing with Mocha

This project uses **Mocha** and **Chai** to test frontend logic written in **TypeScript**.

The tests focus on **pure frontend logic** (business rules and utility functions) and are intentionally kept independent of the backend and Docker setup.

---

## Why Mocha?

Mocha is a lightweight JavaScript testing framework that is well suited for:

- Testing pure utility functions
- Verifying business logic
- Testing role-based logic (e.g. Admin vs User)
- Fast feedback during development

We chose Mocha because it is simple, flexible, and easy to integrate into an existing TypeScript + Vite setup.

---

## Prerequisites

Before running the tests, make sure you have:

- **Node.js** installed
- **npm** available
- Frontend dependencies installed

From the `frontend` directory:

```bash
npm install
npm test
```
