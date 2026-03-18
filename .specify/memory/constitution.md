<!-- 
Sync Impact Report:
- Version change: [INITIAL] → 1.0.0
- List of modified principles:
  - PRINCIPLE_1: Multi-Tenant Data Isolation
  - PRINCIPLE_2: Offline-First Sales Resilience
  - PRINCIPLE_3: Medical & Financial Integrity
  - PRINCIPLE_4: Rigorous Access Control
  - PRINCIPLE_5: High-Performance UX & Barcode Readiness
- Added sections: Technical Architecture Constraints, Development & Quality Gates
- Templates requiring updates: ✅ .specify/templates/plan-template.md, ✅ .specify/templates/spec-template.md, ✅ .specify/templates/tasks-template.md
- Follow-up TODOs: None
-->

# PharmaPOS Constitution

## Core Principles

### I. Multi-Tenant Data Isolation
Every pharmacy must have strictly isolated data. Data leakage between tenants is a critical failure. Implementation MUST use Supabase Row-Level Security (RLS) and tenant-specific identifiers on every table.

### II. Offline-First Sales Resilience
The Smart POS interface must remain functional even without an internet connection. Sales transactions MUST be cached in LocalStorage or IndexedDB and automatically synchronized with the Supabase backend once connectivity is restored.

### III. Medical & Financial Integrity
System integrity is non-negotiable. Records of sales transactions MUST NOT be deleted; corrections are only permitted via parallel "Return" transactions. Inventory management MUST strictly follow First-Expired-First-Out (FEFO) to ensure patient safety and minimize waste.

### IV. Rigorous Access Control
Trial periods are limited to 7 days. Pharmacy owners must be manually approved by a system administrator before full activation. All administrative actions (user management, inventory audits) MUST be logged.

### V. High-Performance UX & Barcode Readiness
The POS interface MUST be fast and responsive. It MUST support direct barcode scanning via mobile camera using `html5-qrcode` and manual search. Price edits are permitted only if the final price exceeds the wholesale batch cost.

## Technical Architecture Constraints

- **Frontend**: React PWA with Tailwind CSS for styling.
- **Backend**: Supabase for Authentication, PostgreSQL with RLS, and Real-time subscriptions.
- **Hardware Integration**: Support for mobile camera as a barcode scanner.
- **Data Persistence**: Offline-first strategy using local caching and background synchronization.

## Development & Quality Gates

- **Financial Logic**: Profit reports (Actual Sale Price - Batch Cost) must be covered by unit tests.
- **Database Rules**: All new tables MUST have RLS policies defined before deployment.
- **Performance**: POS search and scan actions must respond in < 200ms.
- **Documentation**: API contracts and data models must be documented in the feature spec.

## Governance

This constitution governs all technical decisions for the PharmaPOS project. Any deviations from these principles or constraints must be proposed as a formal amendment to this document, including a migration plan and impact assessment.

**Version**: 1.0.0 | **Ratified**: 2026-03-18 | **Last Amended**: 2026-03-18
