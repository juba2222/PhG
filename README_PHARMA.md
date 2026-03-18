# PharmaPOS Professional SaaS

Professional Pharmacy Management System with Multi-tenancy, Smart POS, and Offline-first Sync.

## Tech Stack
- **Frontend**: React.js, Tailwind CSS, Vite
- **Backend/Database**: Supabase (PostgreSQL with RLS)
- **Local Storage**: Dexie.js (Offline Sync)
- **Features**: FEFO Inventory, Barcode Scanning (`html5-qrcode`), PWA support.

## Project Structure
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

## Getting Started

1. **Setup Supabase Schema**:
   Execute the migration script in `supabase/migrations/20260318000000_initial_schema.sql` in your Supabase SQL Editor.
   
2. **Setup Environment**:
   Create a `.env` file in the root directory:
   ```env
   VITE_SUPABASE_URL=your-supabase-url
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

3. **Install Dependencies**:
   ```bash
   npm install
   ```

4. **Run Dev Server**:
   ```bash
   npm run dev
   ```

## Development Phases
Refer to the implementation plan and tasks in `specs/001-pharma-pos-core/` for a detailed breakdown.
