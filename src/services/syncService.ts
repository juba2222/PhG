import { supabase } from './supabaseClient';
import { db, type Sale, type SaleItem } from './db';

/**
 * SyncService: Handles bidirectional syncing between Supabase and IndexedDB.
 */
export const syncService = {
  /**
   * Syncs all pending maby to Supabase.
   */
  async syncPendingSales() {
    const pendingSales = await db.sales.where({ sync_status: 'pending' }).toArray();
    console.log(`SyncService: Found ${pendingSales.length} pending sales.`);

    for (const sale of pendingSales) {
      try {
        await this.postSaleToSupabase(sale);
      } catch (error) {
        console.error(`SyncService: Failed to sync sale ${sale.id}:`, error);
      }
    }
  },

  /**
   * Posts a single sale and its items to Supabase.
   */
  async postSaleToSupabase(sale: Sale): Promise<string> {
    const saleItems = await db.saleItems.where({ sale_id: sale.id }).toArray();

    // 1. Post Sale
    const { data: supabaseSale, error: saleError } = await supabase
      .from('sales')
      .insert({
        pharmacy_id: sale.pharmacy_id,
        total_amount: sale.total_amount,
        payment_method: sale.payment_method,
        sale_date: sale.sale_date,
        is_returned: sale.is_returned
      })
      .select('id')
      .single();

    if (saleError) throw saleError;
    const supabaseSaleId = supabaseSale.id;

    // 2. Post Sale Items
    const itemsToInsert = saleItems.map(item => ({
      sale_id: supabaseSaleId,
      batch_id: item.batch_id,
      quantity: item.quantity,
      sale_price: item.sale_price
    }));

    const { error: itemsError } = await supabase
      .from('sale_items')
      .insert(itemsToInsert);

    if (itemsError) throw itemsError;

    // 3. Update Batch Quantities in Supabase
    for (const item of saleItems) {
      const { data: batch } = await supabase
        .from('batches')
        .select('current_quantity')
        .eq('id', item.batch_id)
        .single();
      
      if (batch) {
        await supabase
          .from('batches')
          .update({ current_quantity: batch.current_quantity - item.quantity })
          .eq('id', item.batch_id);
      }
    }

    // 4. Mark as Synced locally
    await db.sales.update(sale.id!, { 
      sync_status: 'synced',
      supabase_id: supabaseSaleId 
    });

    return supabaseSaleId;
  }
};
