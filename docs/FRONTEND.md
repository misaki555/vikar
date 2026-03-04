# Frontend – Explained

The frontend is a **React + TypeScript** Single Page Application (SPA) built with **Vite**.

---

## How files work together

```
index.html
    │  contains <div id="root"> and loads main.tsx
    ▼
src/main.tsx
    │  mounts React into <div id="root">
    │  loads global styles from index.css
    ▼
src/App.tsx
    │  root component — defines layout and routes
    ▼
src/pages/LoginPage.tsx        ← rendered based on URL
src/pages/DashboardPage.tsx
    │
    ▼
src/components/Navbar.tsx      ← reusable pieces used inside pages
src/components/ShiftCard.tsx
    │
    ▼
src/services/authService.ts    ← API calls to backend
src/services/shiftService.ts
    │
    ▼
src/services/api.ts            ← axios base client (all requests go through this)
    │
    ▼
Backend API at /api/...
```

---

## Full folder structure

```
frontend/
│
├── index.html                  ← single HTML file, entry point
├── vite.config.ts              ← build tool config + dev proxy
├── tsconfig.json               ← TypeScript root (just references others)
├── tsconfig.app.json           ← TypeScript rules for src/ code
├── tsconfig.node.json          ← TypeScript rules for vite.config.ts
├── eslint.config.js            ← code quality rules
├── package.json                ← dependencies and scripts
├── package-lock.json           ← locked dependency versions
├── Dockerfile                  ← builds the Docker image
├── nginx.conf                  ← nginx config inside Docker container
│
├── public/                     ← static files served as-is (favicon, robots.txt)
│
└── src/                        ← ALL your code goes here
    ├── main.tsx                ← mounts React, loads global CSS
    ├── App.tsx                 ← root component, router setup
    ├── index.css               ← global styles (body, fonts, reset)
    │
    ├── pages/                  ← full page components (one per route/URL)
    ├── components/             ← reusable UI pieces
    ├── services/               ← functions that call the backend API
    ├── types/                  ← TypeScript interfaces and types
    ├── hooks/                  ← custom React hooks
    └── context/                ← global state shared across components
```

---

## `src/` folders explained

### `pages/` — one file per page/screen
Each file represents a full screen the user navigates to.
Named after the URL they represent.

```
pages/
├── LoginPage.tsx          ← /login
├── RegisterPage.tsx       ← /register
├── DashboardPage.tsx      ← /dashboard
├── ShiftListPage.tsx      ← /shifts
└── ShiftDetailPage.tsx    ← /shifts/:id
```

A page component is typically large — it fetches data, handles state, and uses multiple components.

---

### `components/` — reusable UI pieces
Small building blocks used inside pages.
A component does ONE thing and can be reused in multiple pages.

```
components/
├── Navbar.tsx             ← top navigation bar (used on every page)
├── ShiftCard.tsx          ← displays one shift (used in lists)
├── LoadingSpinner.tsx     ← loading indicator
└── ConfirmDialog.tsx      ← "Are you sure?" popup
```

**Rule:** If you copy-paste the same UI block in two places → make it a component.

---

### `services/` — backend API calls
Functions that talk to the backend. No UI code here — pure data fetching.
One file per "topic" matching your backend controllers.

```
services/
├── api.ts                 ← axios base client (already exists)
├── authService.ts         ← login(), register(), logout()
├── shiftService.ts        ← getShifts(), createShift(), deleteShift()
├── substituteService.ts   ← getSubstitutes(), getAvailability()
└── facilityService.ts     ← getFacilities(), getFacilityById()
```

Example of what a service file looks like:
```ts
// services/shiftService.ts
import api from "./api";
import { Shift } from "../types/shift";

export const getShifts = () =>
  api.get<Shift[]>("/shifts").then(r => r.data);

export const createShift = (shift: Shift) =>
  api.post<Shift>("/shifts", shift).then(r => r.data);
```

---

### `types/` — TypeScript interfaces
Defines the shape of your data. Must match the DTOs returned by the backend.
One file per domain entity.

```
types/
├── shift.ts               ← interface Shift { id, date, facilityId... }
├── user.ts                ← interface User { id, email, role... }
├── substitute.ts          ← interface Substitute { id, name, location... }
└── facility.ts            ← interface Facility { id, name, address... }
```

Example:
```ts
// types/shift.ts
export interface Shift {
  id: number;
  date: string;
  facilityId: number;
  substituteId?: number;
  status: "open" | "filled" | "cancelled";
}
```

---

### `hooks/` — custom React hooks
Reusable logic extracted from components.
A hook always starts with `use`.

```
hooks/
├── useAuth.ts             ← returns current user, isLoggedIn
├── useShifts.ts           ← fetches and returns shifts list
└── useGeolocation.ts      ← gets user's GPS location
```

Example:
```ts
// hooks/useAuth.ts
export const useAuth = () => {
  const context = useContext(AuthContext);
  return context; // { user, isLoggedIn, logout }
};
```

---

### `context/` — global state
Data that needs to be available everywhere in the app (not just one component).
The most common use is storing the logged-in user after login.

```
context/
└── AuthContext.tsx         ← stores logged-in user + JWT token
```

Example: after login, you store the user in AuthContext.
Then `Navbar.tsx`, `DashboardPage.tsx`, and any other component can read it without passing it down as props.

---

## Config files (don't touch often)

| File | What it does | Edit when... |
|------|-------------|--------------|
| `index.html` | App shell, title, favicon | Changing page title or favicon |
| `vite.config.ts` | Dev proxy, build settings | Adding new proxy routes or build plugins |
| `tsconfig.app.json` | TypeScript strictness | Almost never |
| `eslint.config.js` | Code quality rules | Almost never |
| `package.json` | Dependencies + scripts | Adding a new npm package |

---

## npm scripts

```bash
npm run dev      # Start dev server at http://localhost:5173 (with hot reload)
npm run build    # Compile TypeScript + bundle for production → dist/
npm run lint     # Check code quality with ESLint
npm run preview  # Preview the production build locally
```

---

## How a new feature is built

Example: adding a "List of open shifts" page.

**1. Add the TypeScript type** → `src/types/shift.ts`
```ts
export interface Shift { id: number; date: string; status: string; }
```

**2. Add the API call** → `src/services/shiftService.ts`
```ts
export const getShifts = () => api.get<Shift[]>("/shifts").then(r => r.data);
```

**3. Create the page** → `src/pages/ShiftListPage.tsx`
```tsx
import { getShifts } from "../services/shiftService";
// fetch and display shifts
```

**4. Add a route** → `src/App.tsx`
```tsx
<Route path="/shifts" element={<ShiftListPage />} />
```

**5. Add a link in the navbar** → `src/components/Navbar.tsx`
```tsx
<Link to="/shifts">Shifts</Link>
```

---

## Where does each kind of code go?

| You want to... | File goes in... |
|---------------|-----------------|
| Add a new page / screen | `pages/` |
| Add a button, card, form, modal | `components/` |
| Call the backend API | `services/` |
| Define a data structure | `types/` |
| Share logic between components | `hooks/` |
| Share data between pages (e.g. logged-in user) | `context/` |
| Change global fonts / colors / body styles | `index.css` |
| Change page title or favicon | `index.html` |
| Add a new npm package | `package.json` via `npm install` |
