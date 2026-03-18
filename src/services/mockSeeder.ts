import { db } from './db';

const MOCK_PRODUCTS = [
  { id: 'p1', name: 'Amoxicillin 500mg', barcode: '123456789', category: 'Antibiotics', min_inventory_level: 50, pharmacy_id: 'trial-1' },
  { id: 'p2', name: 'Paracetamol 500mg', barcode: '987654321', category: 'Analgesics', min_inventory_level: 100, pharmacy_id: 'trial-1' },
  { id: 'p3', name: 'Metformin 850mg', barcode: '456789123', category: 'Antidiabetic', min_inventory_level: 30, pharmacy_id: 'trial-1' },
  { id: 'p4', name: 'Aspirin 81mg', barcode: '321654987', category: 'Heart Health', min_inventory_level: 60, pharmacy_id: 'trial-1' },
];

const MOCK_BATCHES = [
  { id: 'b1', product_id: 'p1', batch_number: 'BATCH-A-001', expiry_date: '2026-05-20', wholesale_cost: 0.5, current_quantity: 45, pharmacy_id: 'trial-1' },
  { id: 'b2', product_id: 'p1', batch_number: 'BATCH-A-002', expiry_date: '2026-06-15', wholesale_cost: 0.55, current_quantity: 120, pharmacy_id: 'trial-1' },
  { id: 'b3', product_id: 'p2', batch_number: 'BATCH-P-042', expiry_date: '2026-04-10', wholesale_cost: 0.1, current_quantity: 300, pharmacy_id: 'trial-1' },
  { id: 'b4', product_id: 'p3', batch_number: 'BATCH-M-009', expiry_date: '2026-02-15', wholesale_cost: 0.8, current_quantity: 85, pharmacy_id: 'trial-1' },
];

export async function seedMockData() {
  const productCount = await db.products.count();
  if (productCount === 0) {
    console.log('Seeding mock data for local testing...');
    await db.products.bulkAdd(MOCK_PRODUCTS);
    await db.batches.bulkAdd(MOCK_BATCHES);
    console.log('Mock Data Seeded!');
  }
}
