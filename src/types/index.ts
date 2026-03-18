export interface Product {
  id: string;
  pharmacy_id: string;
  name: string;
  barcode: string;
  category: string;
  min_inventory_level: number;
}

export interface Batch {
  id: string;
  pharmacy_id: string;
  product_id: string;
  batch_number: string;
  expiry_date: string;
  wholesale_cost: number;
  current_quantity: number;
}

export interface Sale {
  id: string;
  pharmacy_id: string;
  customer_id?: string;
  total_amount: number;
  payment_method: string;
  sale_date: string;
  is_returned: boolean;
  sync_status: 'pending' | 'synced';
  supabase_id?: string; // ID returned from Supabase
}

export interface SaleItem {
  id?: string;
  sale_id: string;
  batch_id: string;
  quantity: number;
  sale_price: number;
  product_name?: string; // For display on invoice
}

export interface CartItem {
  product: Product;
  batch: Batch;
  quantity: number;
  editedPrice: number;
}
