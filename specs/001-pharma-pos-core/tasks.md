# Tasks: PharmaPOS Core Implementation

**Input**: Design documents from `/specs/001-pharma-pos-core/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Tests are requested for financial logic (Profit reports). 

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 [P] Create React project structure using Vite in root directory
- [x] T002 [P] Initialize Tailwind CSS and PostCSS configuration
- [x] T003 [P] Install core dependencies: `@supabase/supabase-js`, `dexie`, `html5-qrcode`, `lucide-react`, `recharts`, `react-hot-toast`, `react-to-print`
- [x] T004 [P] Configure Vitest and React Testing Library in `vite.config.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T005 [P] Initialize Supabase client in `src/services/supabaseClient.ts`
- [x] T006 [P] Initialize Dexie local database schema in `src/services/db.ts`
- [x] T007 [P] Create base CSS styles and tailwind theme in `src/index.css`
- [x] T008 [P] Implement AuthContext and high-level routing in `src/context/AuthContext.tsx` and `src/App.tsx`
- [x] T009 [P] Create standard Layout component with Navigation in `src/components/Layout.tsx`

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Pharmacy Registration & Trial Onboarding (Priority: P1) 🎯 MVP

**Goal**: Enable pharmacy owners to register for a 7-day isolated trial and see a pending approval state.

**Independent Test**: Register a new user, verify `pharmacy_id` is assigned, trial date is set, and "Pending Approval" screen is shown.

### Implementation for User Story 1

- [ ] T010 [P] [US1] Create `Pharmacy` and `Owner` TypeScript interfaces in `src/types/index.ts`
- [ ] T011 [P] [US1] Create Registration page with multi-tenant signup form in `src/pages/Register.tsx`
- [ ] T012 [US1] Implement signup logic extracting `pharmacy_id` to Auth metadata in `src/hooks/useAuth.ts`
- [ ] T013 [US1] Create "Pending Approval" dashboard view in `src/pages/Dashboard.tsx`
- [ ] T014 [US1] Setup initial Supabase RLS policies for `pharmacies` and `profiles` tables (SQL migration)

**Checkpoint**: At this point, User Story 1 allows full tenant onboarding (Trial/Isolation).

---

## Phase 4: User Story 2 - High-Speed POS Sales (Priority: P1)

**Goal**: Rapidly add products via barcode/search and finalize sales with FEFO batch selection.

**Independent Test**: Scan/Search a product, verify it enters cart, edit price (>cost), and finalize sale locally.

### Implementation for User Story 2

- [ ] T015 [P] [US2] Create `Product`, `Batch`, `Sale`, and `SaleItem` types in `src/types/index.ts`
- [ ] T016 [P] [US2] Implement Barcode Scanner component using `html5-qrcode` in `src/components/Scanner.tsx`
- [ ] T017 [P] [US2] Create Product Search component in `src/components/ProductSearch.tsx`
- [ ] T018 [P] [US2] Implement POS Cart management state in `src/hooks/useCart.ts`
- [ ] T019 [US2] Build POS Main Interface page in `src/pages/POS.tsx`
- [ ] T020 [US2] Implement Sale Price validation logic (Edited_Price >= Batch Cost) per line item in `src/utils/validators.ts`
- [ ] T021 [US2] Implement Toast Notification triggers for 60-day expiry in `src/hooks/useExpiryAlerts.ts`
- [ ] T022 [US2] Create Invoice Template component for printing in `src/components/Invoice.tsx`
- [ ] T023 [US2] Implement PDF generation and auto-print preview in `src/services/printService.ts`
- [ ] T024 [US2] Implement Local Sale persistence logic in `src/services/salesService.ts` (Dexie write)

**Checkpoint**: POS functions locally with scanning, price checks, and local storage.

---

## Phase 5: User Story 3 - Smart Inventory & FEFO Tracking (Priority: P1)

**Goal**: Automatically select the soonest-to-expire batch and display alerts for low stock.

**Independent Test**: Add multiple batches for one product, verify POS picks the one expiring first.

### Implementation for User Story 3

- [ ] T022 [P] [US3] Implement FEFO sorting utility in `src/utils/fefo.ts`
- [ ] T023 [P] [US3] Create Inventory Management page with Batch tracking in `src/pages/Inventory.tsx`
- [ ] T024 [P] [US3] Implement "Low Stock" and "Expiring Soon" logic in `src/hooks/useInventoryAlerts.ts`
- [ ] T025 [US3] Create Inventory Dashboard Widget for alerts in `src/components/InventoryAlerts.tsx`
- [ ] T026 [US3] Integrate FEFO selection into the `useCart` hook (automatic batch assignment)

**Checkpoint**: Inventory system enforces FEFO and provides proactive stock alerts.

---

## Phase 6: User Story 4 - Offline Resilience (Priority: P2)

**Goal**: Background synchronization of local sales once internet is restored.

**Independent Test**: Perform a sale while offline (dev tools), reconnect, and verify sale appears in Supabase.

### Implementation for User Story 4

- [ ] T027 [P] [US4] Implement Connectivity monitor hook in `src/hooks/useOnlineStatus.ts`
- [ ] T028 [US4] Create Background Sync service logic in `src/services/syncService.ts`
- [ ] T029 [US4] Implement conflict resolution for stock discrepancies in sync logic
- [ ] T030 [US4] Add "Pending Sync" indicators to the UI in `src/components/SyncStatus.tsx`

**Checkpoint**: System resiliently handles network drops and syncs data accurately.

---

## Phase 7: User Story 5 - Profit Performance Analysis (Priority: P3)

**Goal**: Generate financial charts showing actual profit margin per week/month.

**Independent Test**: Check calculations of (Sale Price - Wholesale Cost) across multiple items.

### Tests for User Story 5 (TDD Required)

- [ ] T031 [P] [US5] Unit tests for profit calculation formula in `src/utils/finance.test.ts`

### Implementation for User Story 5

- [ ] T032 [P] [US5] Implement Profit calculation utility in `src/utils/finance.ts`
- [ ] T033 [P] [US5] Create Reports page with Recharts integration in `src/pages/Reports.tsx`
- [ ] T034 [US5] Implement Weekly/Monthly data aggregation hooks in `src/hooks/useReports.ts`

**Checkpoint**: Accurate financial visibility is available to the pharmacy owner.

---

## Phase N: Polish & Cross-Cutting Concerns

- [ ] T035 [P] Setup PWA manifest and service worker for "Add to Home Screen"
- [ ] T036 Implementation of Suppliers & Customers management pages (`src/pages/Directory.tsx`)
- [ ] T037 Final security audit of Supabase RLS policies (SQL scripts)
- [ ] T038 Performance tuning of barcode scanner initialization
- [ ] T039 [P] Final update of `README.md` with operational guide

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Can start immediately.
- **Foundational (Phase 2)**: Depends on Phase 1 completion.
- **User Stories (Phase 3-5)**: High priority P1. Can run in parallel once Phase 2 is done.
- **Offline & Reporting (Phase 6-7)**: Lower priority, depend on core POS/Inventory data traits.

### User Story Dependencies

- **US2 (POS)** depends on **US1 (Auth/Tenant)** for `pharmacy_id`.
- **US3 (FEFO)** extends **US2 (POS)** logic.
- **US4 (Offline)** wraps **US2/US3** data persistence.

---

## Parallel Example: POS Core Components

```bash
# Launch UI components for User Story 2 together:
Task: "Implement Barcode Scanner component in src/components/Scanner.tsx"
Task: "Create Product Search component in src/components/ProductSearch.tsx"
Task: "Implement POS Cart management state in src/hooks/useCart.ts"
```

---

## Implementation Strategy

### MVP First (Core Sales Flow)

1. Complete Setup & Foundation.
2. Complete US1 (Registration/Trial).
3. Complete US2 (Basic POS scanning/sale).
4. Complete US3 (FEFO/Inventory basics).
5. **STOP and VALIDATE**: Test a full sale cycle from registration to stock deduction.
