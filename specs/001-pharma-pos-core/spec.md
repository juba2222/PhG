# Feature Specification: PharmaPOS Core Implementation

**Feature Branch**: `001-pharma-pos-core`  
**Created**: 2026-03-18  
**Status**: Draft  
**Input**: Build a Professional Pharmacy SaaS Web Application (PWA) with multi-tenancy, Smart POS, FEFO inventory, offline support, and reporting.

## Clarifications

### Session 2026-03-18
- Q: Should the sale price be inclusive of tax, or should the system calculate tax separately? → A: There's no tax in the system logic.


## User Scenarios & Testing *(mandatory)*

### User Story 1 - Pharmacy Registration & Trial Onboarding (Priority: P1)
As a Pharmacy Owner, I want to sign up for a trial account so I can evaluate the system for 7 days with my own data isolated from others.

**Why this priority**: Crucial for SaaS growth and data privacy. Multitenancy is a foundational requirement.
**Independent Test**: An owner can register, receive a 7-day trial status, and see an empty dashboard while awaiting admin approval. No data from other pharmacies is visible.

**Acceptance Scenarios**:
1. **Given** a new pharmacy owner on the landing page, **When** they fill the registration form, **Then** a new isolated tenant environment is created with a 7-day trial expiration.
2. **Given** a registered but unapproved owner, **When** they log in, **Then** they see a "Pending Admin Approval" message.

---

### User Story 2 - High-Speed POS Sales (Priority: P1)
As a Pharmacist, I want to quickly add products to a cart using my mobile camera or search, so I can checkout customers efficiently.

**Why this priority**: The core value proposition of the POS. Must be fast and accurate.
**Independent Test**: Adding an item via barcode scan or text search correctly populates the cart with price and inventory verification.

**Acceptance Scenarios**:
1. **Given** the POS interface, **When** I scan a product barcode using the camera, **Then** the product is added to the cart with its FEFO-suggested batch selected.
2. **Given** a product in the cart, **When** I attempt to edit its price, **Then** the system validates that (New Price >= Wholesale cost) and allows the change.
3. **Given** a product added to the cart, **When** its expiry is within 60 days, **Then** a persistent warning notification (Post-it style Toast) is displayed.
4. **Given** a confirmed sale, **When** I click "Confirm Sale", **Then** a professional PDF invoice is generated and the browser's print preview opens automatically.
5. **Given** a completed sale, **When** a return is requested, **Then** I create a parallel "Return" transaction instead of deleting the original sale.

---

### User Story 3 - Smart Inventory & FEFO Tracking (Priority: P1)
As an Inventory Manager, I want the system to track batches and expiry dates so that I always sell the oldest-to-expire stock first (FEFO).

**Why this priority**: Essential for medical compliance and minimizing financial loss from expired stock.
**Independent Test**: Selling a product with multiple batches automatically deducts stock from the batch with the closest expiry date.

**Acceptance Scenarios**:
1. **Given** multiple batches of "Product A" with different expiry dates, **When** a sale occurs, **Then** the system allocates stock from the batch expiring soonest first.
2. **Given** the Inventory Dashboard, **When** stock falls below a threshold or is within 30 days of expiry, **Then** the system displays a "Low Stock" or "Expiring Soon" alert.

---

### User Story 4 - Offline Resilience (Priority: P2)
As a Pharmacist in an area with unstable internet, I want to continue making sales while offline so that business never stops.

**Why this priority**: Prevents loss of revenue during connectivity drops.
**Independent Test**: Disable internet, perform a sale, and verify it appears in history; re-enable internet and verify it syncs to the central database.

**Acceptance Scenarios**:
1. **Given** no internet connection, **When** a sale is finalized, **Then** it is stored locally and marked as "Pending Sync".
2. **Given** a pending sync sale, **When** internet is restored, **Then** the sale is automatically pushed to the server and local status updated.

---

### User Story 5 - Profit Performance Analysis (Priority: P3)
As a Pharmacy Owner, I want to see weekly and monthly profit charts so I can understand the financial health of my business.

**Why this priority**: Provides business intelligence for long-term planning.
**Independent Test**: Verify that the "Total Profit" metric correctly calculates (Sum of Sale Prices - Sum of Wholesale Costs) for a given week.

**Acceptance Scenarios**:
1. **Given** a week of sales activity, **When** I view the Profit Report, **Then** I see a chart showing daily profit calculated from actual sale prices vs batch costs.

---

### Edge Cases
- **Duplicate Barcodes**: System handles products from different manufacturers sharing a barcode (if any) or warns the user.
- **Concurrent Sales**: Two pharmacists selling the last unit of a batch at the exact same time (race condition handling).
- **Offline Conflict**: Editing a product's price on the server while an offline POS has it in a cart.
- **Partial Returns**: Handling a return of 1 item from a 5-item bulk sale.

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: System MUST provide multi-tenant isolation where data is inaccessible between pharmacy accounts.
- **FR-002**: System MUST support barcode scanning via standard mobile camera using browser-based libraries.
- **FR-003**: System MUST enforce a 7-day trial limit for new accounts unless manually extended by Admin.
- **FR-004**: System MUST suggest batches based on FEFO (First-Expired-First-Out) logic during sales.
- **FR-005**: System MUST prevent sales prices from being lower than the batch wholesale cost. No tax calculations are required. Price fields MUST be editable per line item.
- **FR-006**: System MUST trigger a warning Toast Notification if a scanned/added product expires within 60 days.
- **FR-007**: System MUST generate a professional PDF invoice upon sale confirmation and trigger an automatic Print Preview.
- **FR-008**: System MUST persist offline transactions and sync them automatically upon reconnection.
- **FR-009**: System MUST provide Supplier/Customer ledger management (purchases, payments, debts).
- **FR-010**: System MUST generate profit reports using (Sale Price - Batch Cost) formula.

### Key Entities
- **Pharmacy (Tenant)**: Represents the business account, subscription status, and trial dates.
- **Product**: Generic product info (name, category, barcode).
- **Batch**: Specific stock lot with expiry date, wholesale cost, and current quantity.
- **Sale**: Header record of a transaction (total, date, payment type, pharmacy_id).
- **SaleItem**: Individual items in a sale, linked to a specific Batch.
- **ReturnTransaction**: Reversal record linked to an original Sale.
- **Supplier/Customer**: External entities with balances and history.

## Success Criteria *(mandatory)*

### Measurable Outcomes
- **SC-001**: POS search/scan to cart addition must complete in under 500ms even under heavy inventory load.
- **SC-002**: 100% of offline sales must successfully synchronize to the backend within 60 seconds of internet restoration.
- **SC-003**: ZERO data leakage between tenants must be verified via automated security audits.
- **SC-004**: All "Expiring Soon" products must be visible on the dashboard at least 6 months before expiry (configurable).
