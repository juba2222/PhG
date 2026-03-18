import React, { forwardRef } from 'react';
import type { CartItem } from '../hooks/useCart';

interface InvoiceProps {
  pharmacyName: string;
  transactionId: string | null;
  saleDate: string;
  items: CartItem[];
  totalAmount: number;
  paymentMethod: string;
}

export const Invoice = forwardRef<HTMLDivElement, InvoiceProps>((props, ref) => {
  const { pharmacyName, transactionId, saleDate, items, totalAmount, paymentMethod } = props;

  return (
    <div ref={ref} id="printable-invoice" className="p-10 font-sans max-w-2xl mx-auto bg-white border border-slate-100">
      {/* Header */}
      <div className="text-center mb-8 border-b-2 border-slate-100 pb-6">
        <h1 className="text-2xl font-bold uppercase tracking-wide text-slate-800">{pharmacyName}</h1>
        <p className="text-slate-500 text-sm mt-1">Official Digital Pharmacy Solutions Receipt</p>
      </div>

      {/* Details */}
      <div className="grid grid-cols-2 gap-4 text-sm mb-8 text-slate-600 bg-slate-50 p-4 rounded-lg">
        <div>
          <span className="font-semibold block text-slate-400 uppercase text-[10px]">Transaction ID</span>
          <span className="font-mono">{transactionId || 'Pending...'}</span>
        </div>
        <div>
          <span className="font-semibold block text-slate-400 uppercase text-[10px]">Date & Time</span>
          {new Date(saleDate).toLocaleString()}
        </div>
        <div>
          <span className="font-semibold block text-slate-400 uppercase text-[10px]">Payment Method</span>
          <span className="capitalize">{paymentMethod}</span>
        </div>
        <div>
          <span className="font-semibold block text-slate-400 uppercase text-[10px]">Currency</span>
          USD
        </div>
      </div>

      {/* Table */}
      <table className="w-full mb-8 text-sm">
        <thead className="border-b-2 border-slate-100">
          <tr className="text-left text-slate-400 uppercase text-[10px]">
            <th className="py-3 font-semibold">Item Description</th>
            <th className="py-3 font-semibold text-center">Qty</th>
            <th className="py-3 font-semibold text-right">Price</th>
            <th className="py-3 font-semibold text-right">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {items.map((item, idx) => (
            <tr key={idx} className="text-slate-700">
              <td className="py-4">
                <div className="font-medium">{item.product.name}</div>
                <div className="text-[10px] text-slate-400 font-mono tracking-tighter">
                  Batch: {item.batch.batch_number} (Exp: {item.batch.expiry_date})
                </div>
              </td>
              <td className="py-4 text-center">{item.quantity}</td>
              <td className="py-4 text-right">${item.editedPrice.toFixed(2)}</td>
              <td className="py-4 text-right font-medium">${(item.editedPrice * item.quantity).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-end pt-4 border-t-2 border-slate-800">
        <div className="w-64 space-y-3">
          <div className="flex justify-between text-slate-600 text-sm">
            <span>Subtotal</span>
            <span>${totalAmount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-600 text-sm">
            <span>Tax (0%)</span>
            <span>$0.00</span>
          </div>
          <div className="flex justify-between text-xl font-bold text-slate-900 pt-2 border-t border-slate-100">
            <span>TOTAL</span>
            <span>${totalAmount.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-16 text-center text-[10px] text-slate-400 uppercase tracking-[0.2em]">
        Thank you for choosing {pharmacyName}
      </div>
    </div>
  );
});

Invoice.displayName = 'Invoice';
