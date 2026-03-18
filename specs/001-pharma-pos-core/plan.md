# Implementation Plan: PharmaPOS Core Implementation

**Branch**: `001-pharma-pos-core` | **Date**: 2026-03-18 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-pharma-pos-core/spec.md`

## Summary

Build a professional Pharmacy SaaS PWA using React, Tailwind CSS, and Supabase. The core focus is providing a lightning-fast POS interface with barcode scanning, strictly enforced FEFO (First-Expired-First-Out) inventory tracking, and robust offline resilience. The system architecture is multi-tenant by design, using Supabase Row-Level Security (RLS) to ensure absolute data isolation between pharmacies.

## Technical Context

**Language/Version**: TypeScript / React 18+
**Primary Dependencies**: Vite, Tailwind CSS, Supabase Auth/DB, `html5-qrcode`, `lucide-react`, `recharts`, `react-hot-toast` (for expiry alerts), `react-to-print` (for PDF invoices)
**Storage**: Supabase (PostgreSQL), LocalStorage/IndexedDB (via `Dexie.js` or `PouchDB` for offline persistence)
**Testing**: Vitest / React Testing Library (Priority: Financial profit calculations)
**Target Platform**: Progressive Web App (Mobile/Desktop Browser)
**Project Type**: Multi-tenant SaaS Web Application
**Performance Goals**: POS scanning and search < 200ms
**Constraints**: 
- Multi-tenancy via Supabase RLS policies.
- 7-day trial enforcement with manual admin approval for owners.
- Offline-first sales flow with background synchronization.
- FEFO-compliant inventory selection.
- Zero-deletion policy for sales (Returns only).
**Scale/Scope**: MVP with core Sales, Inventory, and Reporting for small to medium pharmacies.

## Constitution Check

| Gate | Status | Context |
|------|--------|---------|
| Multi-Tenant Isolation (RLS) | ✅ PASS | All PostgreSQL tables will include `pharmacy_id` and RLS policies mapping to user meta-data. |
| Offline-First Resilience | ✅ PASS | `Dexie.js` will be used to cache inventory and buffer sales while offline. |
| Sale Immutability (Returns only) | ✅ PASS | `sales` table will not support DELETE. `returns` table will link to original sale. |
| FEFO Compliance | ✅ PASS | Product selection in POS will query `batches` table ordered by `expiry_date` ASC. |
| Trial/Access Control | ✅ PASS | Supabase Auth triggers/edge functions will manage trial expiration and approval flags. |

## Project Structure

### Documentation (this feature)

```text
specs/001-pharma-pos-core/
├── plan.md              # This file
├── research.md          # Technical decisions and best practices
├── data-model.md        # Database schema and RLS policies
├── quickstart.md        # Setup instructions for this feature
├── contracts/           # API and data synchronization protocols
└── tasks.md             # Implementation tasks
```

### Source Code (repository root)

```text
src/
├── components/          # Reusable UI (Scanner, Cart, Charts)
├── context/             # Auth and OfflineSync providers
├── hooks/               # usePOS, useInventory, useOffline
├── pages/               # Auth, POS, Inventory, Reports, Owners
├── services/            # Supabase clients and local cache (Dexie)
├── utils/               # FEFO logic, Financial calculations
├── types/               # TypeScript interfaces
└── tests/               # Unit and integration tests
```

**Structure Decision**: A unified React project structure optimized for PWA. `services/` will contain both the remote (Supabase) and local (offline) data access layers.

## Complexity Tracking

*No violations of constitution established.*
