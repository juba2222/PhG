# Quickstart: PharmaPOS Core Implementation

## Prerequisites

- [Node.js v20+](https://nodejs.org/)
- [Supabase CLI](https://supabase.com/docs/guides/cli)
- [Vite](https://vitejs.dev/guide/)

## Local Development Setup

1. **Clone the repository**:
   ```bash
   git clone [repo-url]
   cd pharmacy
   ```

2. **Initialize Supabase**:
   ```bash
   supabase init
   supabase start
   ```

3. **Install dependencies**:
   ```bash
   npm install
   ```

4. **Environment Configuration**:
   Create a `.env` file with your project keys:
   ```env
   VITE_SUPABASE_URL=http://127.0.0.1:54321
   VITE_SUPABASE_ANON_KEY=your-project-anon-key
   ```

5. **Start Dev Server**:
   ```bash
   npm run dev
   ```

6. **Create a Test Pharmacy Account**:
   - Go to `http://localhost:5173/register`
   - Complete the owner signup.
   - Note: You must wait for admin approval (or manually toggle `is_approved` in the database).

## Project Structure Overivew

- `src/hooks/useOfflineSync.ts`: Contains the logic for syncing local sales to the server.
- `src/components/Scanner.tsx`: Features the camera barcode integration.
- `src/utils/fefo.ts`: Implements the sorting logic for batch expiry.
