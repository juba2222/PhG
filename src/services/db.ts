import Dexie, { type EntityTable } from 'dexie';

interface Product {
  id?: string;
  pharmacy_id: string;
  name: string;
  barcode: string;
  category: string;
  min_inventory_level: number;
}

interface Batch {
  id?: string;
  pharmacy_id: string;
  product_id: string;
  batch_number: string;
  expiry_date: string;
  wholesale_cost: number;
  current_quantity: number;
}

interface Sale {
  id?: string;
  pharmacy_id: string;
  customer_id?: string;
  total_amount: number;
  payment_method: string;
  sale_date: string;
  is_returned: boolean;
  sync_status: 'pending' | 'synced';
}

interface SaleItem {
  id?: string;
  pharmacy_id: string;
  sale_id: string;
  batch_id: string;
  quantity: number;
  sale_price: number;
}

export const db = new Dexie('PharmaPOS_Offline') as Dexie & {
  products: EntityTable<Product, 'id'>;
  batches: EntityTable<Batch, 'id'>;
  sales: EntityTable<Sale, 'id'>;
  saleItems: EntityTable<SaleItem, 'id'>;
};

// Schema definition: 
// The first column in the comma-separated string is the primary key (id).
// Subsequent names are indexed properties.
db.version(1).stores({
  products: 'id, barcode, pharmacy_id',
  batches: 'id, product_id, expiry_date, pharmacy_id',
  sales: 'id, sale_date, pharmacy_id, sync_status',
  saleItems: 'id, sale_id, batch_id, pharmacy_id'
});

export type { Product, Batch, Sale, SaleItem };
