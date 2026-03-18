# Sync Protocol: Offline Sales Persistence

As required by the **PharmaPOS Constitution**, the POS must remain functional during internet outages.

## Offline Storage Pattern (`Dexie.js`)

1. **Local Inventory Cache**: 
   - Before a shift starts, all `Products` and `Batches` are queried and cached locally.
   - Updates are periodically fetched from the API.

2. **Sales Buffering**:
   - `sales` and `sale_items` are initially written to the local indexedDB.
   - Status: `pending_sync`

3. **Background Sync Worker**:
   - A `Service Worker` or `useEffect`-based listener monitors `navigator.onLine`.
   - When online, it reads all `pending_sync` records and attempts a batch upsert to Supabase.
   - On success: Local records are marked as `synced`.

## API Contracts (Supabase Wrapper)

### POST `/rpc/finalize_sale`
Executes a transaction that:
1. Records the `sale` header.
2. Inserts all `sale_items`.
3. Decrements `batches` quantity.
4. Validates that `sale_price >= wholesale_cost`.

### GET `/rpc/fefo_recommendation`
Returns the ID of the batch expiring soonest for a specific product.

## Error Handling

- **Insufficent Stock**: If the local cache says 10 units are available but the server has only 5 (due to a race condition with another terminal), the sync will fail with a `409 Conflict`.
- **Resolution**: The pharmacist will receive an alert to manually adjust the sale or inform the customer.
