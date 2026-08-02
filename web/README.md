# KitcheNazo Kitchen Dashboard (Web)

Standalone merchant dashboard for kitchen owners and staff. Lives at `/web`, separate from the mobile customer app.

## Stack

- **Next.js 16** (App Router)
- **Tailwind CSS v4**
- **Clerk** (`@clerk/nextjs`) — staff authentication
- **Lucide React** — icons
- **Zustand** — local mock state (replace with API calls later)

## Getting Started

1. Copy environment variables:

```bash
cp .env.local.example .env.local
```

2. Add your Clerk keys (same Clerk app as mobile):

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

3. In [Clerk Dashboard](https://dashboard.clerk.com) → Users → select a staff user → **Public metadata**:

```json
{
  "role": "kitchen_owner",
  "kitchenId": "1",
  "kitchenName": "ROZ & NAZ"
}
```

4. Run the dev server (uses **port 3001** so NestJS can keep port 3000):

```bash
npm run dev
```

Open [http://localhost:3001](http://localhost:3001) in **Chrome or Edge** (Clerk often fails in the Cursor embedded browser).

## Routes

| Route       | Description                          |
|-------------|--------------------------------------|
| `/orders`   | Order queue (card grid)              |
| `/menu`     | Menu management table                |
| `/settings` | Kitchen ID, Clerk userId, sync guide |
| `/sign-in`  | Staff sign-in                        |
| `/unauthorized` | Shown when role metadata is missing |

## Syncing With the Customer Mobile App

The link between apps is **`kitchenId`**, not the Clerk `userId` directly:

1. **Customer checkout** (mobile) creates an order with `kitchenId: "1"` (from the kitchen menu they ordered from).
2. **Backend** stores the order: `{ id, kitchenId, customerId, items, status: "New", ... }`.
3. **This dashboard** reads the signed-in staff member's Clerk **public metadata** → `kitchenId`.
4. Fetch orders filtered by that ID: `GET /orders?kitchenId=1`.
5. Status button clicks PATCH the order: `{ status: "Preparing" }` → customer tracking updates.

The Clerk **`userId`** identifies the *staff member*. The **`kitchenId`** in metadata identifies *which kitchen* they manage. One kitchen can have multiple staff users sharing the same `kitchenId`.

## Project Structure

```
web/src/
├── app/
│   ├── (dashboard)/     # Protected merchant area
│   │   ├── layout.tsx   # Sidebar + staff role guard
│   │   ├── orders/
│   │   ├── menu/
│   │   └── settings/
│   ├── sign-in/
│   ├── sign-up/
│   └── unauthorized/
├── components/
│   ├── dashboard-sidebar.tsx
│   ├── order-card.tsx
│   └── menu-table.tsx
├── lib/kitchen-auth.ts
├── store/use-dashboard-store.ts
└── middleware.ts        # Clerk route protection
```
