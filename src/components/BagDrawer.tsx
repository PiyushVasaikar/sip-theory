import React, { useState } from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, CheckCircle2 } from 'lucide-react';
import { CartCustomization } from './HeroCarousel';

export interface CartItem extends CartCustomization {
  cartId: string;
  quantity: number;
}

interface BagDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (cartId: string, delta: number) => void;
  onRemove: (cartId: string) => void;
  onClearCart: () => void;
}

export const BagDrawer: React.FC<BagDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onClearCart,
}) => {
  const [orderPlaced, setOrderPlaced] = useState(false);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const tax = subtotal * 0.0825;
  const total = subtotal + tax;

  const handleCheckout = () => {
    setOrderPlaced(true);
    setTimeout(() => {
      onClearCart();
      setOrderPlaced(false);
      onClose();
    }, 2400);
  };

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/55 backdrop-blur-sm transition-opacity"
      />

      {/* Slide-over Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-[420px] flex-col bg-[#161618] text-white shadow-2xl border-l border-white/10">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-[#9CE368]" />
            <h2 className="text-xs font-bold tracking-[0.22em] uppercase">
              YOUR SIP BAG
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close bag"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/8 text-white/75 transition-colors hover:bg-white/16 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {orderPlaced ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <CheckCircle2 className="h-14 w-14 text-[#9CE368] mb-4" />
              <h3 className="font-serif-editorial text-3xl font-semibold mb-2">
                Ritual Confirmed
              </h3>
              <p className="text-xs text-white/60 max-w-[260px] leading-relaxed">
                Your cold-crafted beverages are being whisked &amp; poured now.
                Estimated pickup: <strong className="text-white">4 mins</strong>.
              </p>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white/5 border border-white/10">
                <ShoppingBag className="h-6 w-6 text-white/35" />
              </div>
              <p className="font-serif-editorial text-2xl text-white/85 mb-1">
                Your bag is empty
              </p>
              <p className="text-xs text-white/50 max-w-[240px]">
                Customize any of our five signature drinks to begin your order.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {items.map((item) => (
                <div
                  key={item.cartId}
                  className="flex gap-3.5 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5"
                >
                  <div
                    className="flex h-20 w-16 shrink-0 items-center justify-center rounded-xl p-1.5"
                    style={{ background: item.drink.theme.cardBg }}
                  >
                    <img
                      src={item.drink.cupImage}
                      alt={item.drink.name}
                      className="h-full w-auto object-contain"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-serif-editorial text-lg font-semibold leading-tight">
                          {item.drink.name}
                        </h4>
                        <p className="text-[11px] text-white/55 mt-0.5">
                          {item.size.label} · {item.milk.label} · {item.sweetness} ·{' '}
                          {item.ice} Ice
                        </p>
                      </div>
                      <button
                        onClick={() => onRemove(item.cartId)}
                        aria-label="Remove item"
                        className="text-white/35 hover:text-rose-400 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-2 py-0.5">
                        <button
                          onClick={() => onUpdateQty(item.cartId, -1)}
                          className="p-1 text-white/70 hover:text-white cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-mono-tech text-[11px] w-4 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQty(item.cartId, 1)}
                          className="p-1 text-white/70 hover:text-white cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="font-mono-tech text-xs font-bold">
                        ${(item.unitPrice * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && !orderPlaced && (
          <div className="border-t border-white/10 bg-[#121214] px-6 py-5">
            <div className="flex justify-between text-xs text-white/55 mb-1.5">
              <span>Subtotal</span>
              <span className="font-mono-tech">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs text-white/55 mb-3">
              <span>Estimated Tax</span>
              <span className="font-mono-tech">${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm font-bold mb-5 pt-2 border-t border-white/10">
              <span>Total</span>
              <span className="font-mono-tech">${total.toFixed(2)}</span>
            </div>

            <button
              onClick={handleCheckout}
              className="w-full rounded-full bg-[#9CE368] py-3.5 text-[11.5px] font-bold tracking-[0.18em] uppercase text-[#112111] transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              PLACE ORDER — ${total.toFixed(2)}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
