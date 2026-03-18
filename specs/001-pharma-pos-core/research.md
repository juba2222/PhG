# Research: PharmaPOS Core Implementation

## Decision: `html5-qrcode` for Barcode Scanning
- **Rationale**: Browser-native camera access with a high success rate on mobile devices. No specialized hardware is required, fulfilling the PWA/SaaS goal.
- **Implementation Strategy**: Wrapped in a React component with `useEffect` for initialization/destruction to prevent memory leaks and camera lock-up.
- **Alternatives considered**: `QuaggaJS` (older, performance issues), `ZXing` (can be large, but robust). `html5-qrcode` was chosen for its active maintenance and high mobile performance.

## Decision: `Dexie.js` for Offline Resilience
- **Rationale**: A wrapper for IndexedDB that is faster and more powerful than LocalStorage. It handles structured data (Products, Batches, Sales) easily and can buffer sales while offline.
- **Integration with Supabase**: `sales` will be written to `Dexie` first, then a background worker will attempt to sync to Supabase. If successful, the local record will be marked as synced.
- **Alternatives considered**: `PouchDB` (good for sync but overkill/heavy), `LocalStorage` (too small, no indexing support).

## Decision: Supabase Multi-tenancy via RLS
- **Rationale**: PostgreSQL's Row-Level Security (RLS) is the most robust way to ensure data isolation. Every table will have a `pharmacy_id` column.
- **Security Rule**: 
  ```sql
  CREATE POLICY "Pharmacy isolation" ON "public"."inventory"
  AS PERMISSIVE FOR ALL
  TO authenticated
  USING (pharmacy_id = (auth.jwt() ->> 'pharmacy_id')::uuid);
  ```
- **Rationale**: This prevents developers from accidentally leaking data via "forgetting a WHERE clause" in application code.

## Decision: FEFO Query Logic (First-Expired-First-Out)
- **Rationale**: Patient safety is priority #3 in our constitution.
- **POS Logic**: When a user selects a product, the system will automatically prioritize the batch with the closest `expiry_date` where `quantity > 0`.
- **Query Example**:
  ```sql
  SELECT * FROM batches 
  WHERE product_id = $1 AND quantity > 0 
  ORDER BY expiry_date ASC 
  LIMIT 1;
  ```

## Decision: Financial Integrity (Return Policy)
- **Rationale**: Prevent "inventory shrinkage" through transaction deletion.
- **Corrective Action**: Deleting a sale is disabled at the database level via a trigger. Instead, a "Return" transaction record will be created that reverses the financial and inventory impact of the original sale.
