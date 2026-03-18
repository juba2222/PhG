# Data Model: PharmaPOS Core Implementation

## Entity Diagrams & Relationships

Every entity in this model MUST include:
- `id` (UUID, primary key)
- `pharmacy_id` (UUID, foreign key to `pharmacies`, indexed)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

---

### Pharmacies (Tenants)
- `id`: UUID (matches Supabase Auth metadata or external ID)
- `name`: Text (Pharmacy name)
- `trial_ends_at`: Timestamp (Current Date + 7 days)
- `is_approved`: Boolean (Default: FALSE, manually set by Admin)
- `owner_id`: UUID (Foreign key to `auth.users`)

### Products
- `barcode`: Text (Unique within a pharmacy)
- `name`: Text
- `category`: Text (Tablet, Syrup, etc.)
- `min_inventory_level`: Integer (For "Low Stock" alerts)

### Batches (FEFO Tracking)
- `product_id`: UUID (Foreign key to `products`)
- `batch_number`: Text
- `expiry_date`: Date (Primary sort key for FEFO)
- `wholesale_cost`: Decimal (Used in profit reporting)
- `current_quantity`: Integer

### Sales (Immutability Enforced)
- `customer_id`: UUID (Foreign key to `customers`, optional)
- `total_amount`: Decimal
- `payment_method`: Enum (Cash, Balance, etc.)
- `sale_date`: Timestamp
- `is_returned`: Boolean (Default: FALSE)

### SaleItems
- `sale_id`: UUID (Foreign key to `sales`)
- `batch_id`: UUID (Foreign key to `batches`)
- `quantity`: Integer
- `sale_price`: Decimal (Constraint: `sale_price` > `batches.wholesale_cost`)

### ReturnTransactions
- `original_sale_id`: UUID (Foreign key to `sales`)
- `return_reason`: Text
- `total_returned`: Decimal
- `return_date`: Timestamp

### Customers / Suppliers
- `type`: Enum (Customer, Supplier)
- `name`: Text
- `balance`: Decimal (Current debt or credit)
- `phone`: Text

---

## Row-Level Security (RLS) Policies

Every table in the `public` schema MUST have RLS enabled:

```sql
ALTER TABLE "public"."products" ENABLE ROW LEVEL SECURITY;

-- Select/Update/Insert policy
CREATE POLICY "Pharmacy Isolation" ON "public"."products"
FOR ALL
TO authenticated
USING (pharmacy_id = (auth.jwt() ->> 'pharmacy_id')::uuid)
WITH CHECK (pharmacy_id = (auth.jwt() ->> 'pharmacy_id')::uuid);
```

---

## Integrity Constraints & Triggers

1. **Trial Enforcement**: A function `check_trial_status()` should be called before any write operation to verify `trial_ends_at > NOW()` for the pharmacy.
2. **Profit Validation**: A database constraint or transition logic ensures `SaleItems.sale_price >= Batches.wholesale_cost`.
3. **Inventory Sync**: Sale insertion MUST decrement `batches.current_quantity`. Returns MUST increment it back.
