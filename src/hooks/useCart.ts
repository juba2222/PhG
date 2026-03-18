import { useState, useCallback, useEffect } from 'react';
import { db, type Product, type Batch } from '../services/db';
import toast from 'react-hot-toast';

export interface CartItem {
  product: Product;
  batch: Batch;
  quantity: number;
  editedPrice: number;
}

export function useCart(pharmacyId: string | null) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // 1. Add product to cart
  const addToCart = useCallback(async (barcode: string) => {
    if (!pharmacyId) return;

    // Search for product and batch
    const product = await db.products.where({ barcode }).first();
    if (!product) {
      toast.error('Product not found in inventory.');
      return;
    }

    // FEFO: Get soonest to expire batch with inventory
    const batch = await db.batches
      .where({ product_id: product.id })
      .filter(b => b.current_quantity > 0)
      .sortBy('expiry_date')
      .then(batches => batches[0]);

    if (!batch) {
      toast.error('No stock available for this product.');
      return;
    }

    // Expiry Alert
    const expiryDate = new Date(batch.expiry_date);
    const today = new Date();
    const diffDays = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 60 && diffDays > 0) {
      toast.loading(`Warning: Expiry Alert! Batch '${batch.batch_number}' expires in ${diffDays} days.`, {
        duration: 4000,
        className: 'toast-warning',
      });
    } else if (diffDays <= 0) {
      toast.error('Batch is expired and cannot be sold.');
      return;
    }

    setCartItems(prevItems => {
      const existing = prevItems.find(item => item.batch.id === batch.id);
      if (existing) {
        return prevItems.map(item => 
          item.batch.id === batch.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prevItems, { 
        product, 
        batch, 
        quantity: 1, 
        editedPrice: batch.wholesale_cost * 1.25 // Default 25% margin
      }];
    });
  }, [pharmacyId]);

  // 2. Remove item from cart
  const removeFromCart = (batchId: string) => {
    setCartItems(prev => prev.filter(item => item.batch.id !== batchId));
  };

  // 3. Update Item Price with validation
  const updateItemPrice = (batchId: string, newPrice: number) => {
    const item = cartItems.find(item => item.batch.id === batchId);
    if (item && newPrice >= item.batch.wholesale_cost) {
      setCartItems(prev => prev.map(item => 
        item.batch.id === batchId ? { ...item, editedPrice: newPrice } : item
      ));
    } else {
      toast.error(`Sale price cannot be lower than the wholesale cost ($${item?.batch.wholesale_cost}).`);
    }
  };

  // 4. Update Item Quantity
  const updateItemQuantity = (batchId: string, qty: number) => {
    const item = cartItems.find(item => item.batch.id === batchId);
    if (item && qty <= item.batch.current_quantity && qty > 0) {
      setCartItems(prev => prev.map(item => 
        item.batch.id === batchId ? { ...item, quantity: qty } : item
      ));
    } else if (item && qty > item.batch.current_quantity) {
      toast.error(`Only ${item.batch.current_quantity} units available.`);
    }
  };

  const clearCart = () => setCartItems([]);

  const totalAmount = cartItems.reduce((sum, item) => sum + (item.editedPrice * item.quantity), 0);

  return { 
    cartItems, 
    addToCart, 
    removeFromCart, 
    updateItemPrice, 
    updateItemQuantity, 
    clearCart,
    totalAmount 
  };
}
