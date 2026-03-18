-- Initial Schema for PharmaPOS SaaS

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Pharmacies (Tenants)
CREATE TABLE IF NOT EXISTS public.pharmacies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    trial_ends_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + interval '7 days'),
    is_approved BOOLEAN NOT NULL DEFAULT FALSE,
    owner_id UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 2. Profiles (Link Users to Pharmacies)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    pharmacy_id UUID REFERENCES public.pharmacies(id) ON DELETE CASCADE,
    full_name TEXT,
    role TEXT CHECK (role IN ('owner', 'pharmacist', 'manager')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 3. Products
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES public.pharmacies(id) ON DELETE CASCADE,
    barcode TEXT NOT NULL,
    name TEXT NOT NULL,
    category TEXT,
    min_inventory_level INTEGER DEFAULT 10,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE(pharmacy_id, barcode)
);

-- 4. Batches (FEFO Tracking)
CREATE TABLE IF NOT EXISTS public.batches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES public.pharmacies(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    batch_number TEXT NOT NULL,
    expiry_date DATE NOT NULL,
    wholesale_cost DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    current_quantity INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 5. Customers & Suppliers
CREATE TABLE IF NOT EXISTS public.parties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES public.pharmacies(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('customer', 'supplier')),
    name TEXT NOT NULL,
    phone TEXT,
    balance DECIMAL(12,2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 6. Sales
CREATE TABLE IF NOT EXISTS public.sales (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES public.pharmacies(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES public.parties(id),
    total_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    payment_method TEXT NOT NULL DEFAULT 'cash', -- cash, card, bank, credit
    sale_date TIMESTAMP WITH TIME ZONE DEFAULT now(),
    is_returned BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 7. Sale Items
CREATE TABLE IF NOT EXISTS public.sale_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES public.pharmacies(id) ON DELETE CASCADE,
    sale_id UUID NOT NULL REFERENCES public.sales(id) ON DELETE CASCADE,
    batch_id UUID NOT NULL REFERENCES public.batches(id),
    quantity INTEGER NOT NULL,
    sale_price DECIMAL(12,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    CONSTRAINT sale_price_gt_cost CHECK (sale_price >= 0) -- Validation will be enforced via trigger or application logic comparing to batch wholesale_cost
);

-- 8. Return Transactions
CREATE TABLE IF NOT EXISTS public.return_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES public.pharmacies(id) ON DELETE CASCADE,
    original_sale_id UUID NOT NULL REFERENCES public.sales(id),
    return_reason TEXT,
    total_returned DECIMAL(12,2) NOT NULL,
    return_date TIMESTAMP WITH TIME ZONE DEFAULT now(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.pharmacies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sale_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.return_transactions ENABLE ROW LEVEL SECURITY;

-- 9. RLS Policies (Isolation by pharmacy_id)
-- Note: Profiles table is a special case (users see their own profile or their pharmacy's users)

-- Helper function to get pharmacy_id from JWT metadata
CREATE OR REPLACE FUNCTION auth.get_pharmacy_id() 
RETURNS UUID AS $$
    SELECT (auth.jwt() -> 'user_metadata' ->> 'pharmacy_id')::UUID;
$$ LANGUAGE SQL STABLE;

-- Generic Policy Template for Pharmacy Isolation
-- We apply this to all tables except pharmacies (initial signup) and profiles (initial setup)

-- Products Policy
CREATE POLICY "Pharmacy Isolation - Products" ON public.products
    FOR ALL USING (pharmacy_id = auth.get_pharmacy_id());

-- Batches Policy
CREATE POLICY "Pharmacy Isolation - Batches" ON public.batches
    FOR ALL USING (pharmacy_id = auth.get_pharmacy_id());

-- Parties Policy
CREATE POLICY "Pharmacy Isolation - Parties" ON public.parties
    FOR ALL USING (pharmacy_id = auth.get_pharmacy_id());

-- Sales Policy
CREATE POLICY "Pharmacy Isolation - Sales" ON public.sales
    FOR ALL USING (pharmacy_id = auth.get_pharmacy_id());

-- Sale Items Policy
CREATE POLICY "Pharmacy Isolation - Sale Items" ON public.sale_items
    FOR ALL USING (pharmacy_id = auth.get_pharmacy_id());

-- Return Transactions Policy
CREATE POLICY "Pharmacy Isolation - Returns" ON public.return_transactions
    FOR ALL USING (pharmacy_id = auth.get_pharmacy_id());

-- Pharmacies Policy (Owners can see their own pharmacy)
CREATE POLICY "Pharmacy Isolation - Own Pharmacy" ON public.pharmacies
    FOR SELECT USING (id = auth.get_pharmacy_id());

-- Profiles Policy (Users can see their own profile and others in the same pharmacy)
CREATE POLICY "Pharmacy Isolation - Profiles" ON public.profiles
    FOR ALL USING (pharmacy_id = auth.get_pharmacy_id());

-- 10. Triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_pharmacies_modtime BEFORE UPDATE ON public.pharmacies FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_profiles_modtime BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_products_modtime BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_batches_modtime BEFORE UPDATE ON public.batches FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_parties_modtime BEFORE UPDATE ON public.parties FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_sales_modtime BEFORE UPDATE ON public.sales FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_sale_items_modtime BEFORE UPDATE ON public.sale_items FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- 11. Inventory Sync Trigger (Decrement on Sale)
CREATE OR REPLACE FUNCTION decrement_inventory_on_sale()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.batches
    SET current_quantity = current_quantity - NEW.quantity
    WHERE id = NEW.batch_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_decrement_inventory AFTER INSERT ON public.sale_items
FOR EACH ROW EXECUTE PROCEDURE decrement_inventory_on_sale();

-- 12. Return Sync Trigger (Increment on Return)
-- This is a bit more complex as it depends on how we structure the return_items. 
-- For now, we'll keep it simple or handled in application logic for MVP.
