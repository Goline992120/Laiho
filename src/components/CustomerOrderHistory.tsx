import React from 'react';
import { Archive, MessageSquare, RotateCcw, Trash2 } from 'lucide-react';
import { CustomerOrderRecord } from '../types/shiper';
import { formatVnd, SERVICE_AREA_CATALOG } from '../utils/pricing';

interface CustomerOrderHistoryProps {
  orders: CustomerOrderRecord[];
  onCopyOrder: (order: CustomerOrderRecord) => void;
  onReuseOrder: (order: CustomerOrderRecord) => void;
  onDeleteOrder: (id: string) => void;
  onClearHistory: () => void;
  onNotifyZaloOpen: (digitsFormatted: string) => void;
}

export const CustomerOrderHistory: React.FC<CustomerOrderHistoryProps> = ({
  orders,
  onCopyOrder,
  onReuseOrder,
  onDeleteOrder,
  onClearHistory,
  onNotifyZaloOpen,
}) => {
  if (orders.length === 0) {
    return null;
  }

  return (
    <section id="lich-su" aria-labelledby="history-heading" className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Archive className="h-4 w-4 text-[#8bc53f]" />
          <h2 id="history-heading" className="text-lg font-extrabold text-[#eef5ea] tabular-nums">
            Đơn đã gửi gần đây ({orders.length})
          </h2>
        </div>

        <button
          type="button"
          onClick={onClearHistory}
          className="inline-flex min-h-[44px] items-center px-2 text-xs font-semibold text-[#9cb496] underline hover:text-red-300"
        >
          Xóa lịch sử
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {orders.map((ord) => (
          <article
            key={ord.id}
            className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111a10] p-4"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
                  <span className="font-mono font-extrabold text-[#f2c94c]">#{ord.orderCode}</span>
                  <span aria-hidden="true" className="text-[#5c7257]">
                    ·
                  </span>
                  <span className="text-[#9cb496]">{ord.createdAtDisplay}</span>
                </div>

                <span className="text-sm font-extrabold text-[#8bc53f] tabular-nums">
                  {formatVnd(ord.estimatedFee)}
                </span>
              </div>

              <h3 className="mt-1.5 text-xs font-bold text-[#eef5ea]">{ord.serviceLabel}</h3>
              <p className="mt-1 text-xs text-[#cde0c8]">
                {ord.pickupAddress} → {ord.dropoffAddress}
              </p>
              <p className="mt-1 text-[11px] text-[#9cb496] tabular-nums">
                {SERVICE_AREA_CATALOG[ord.serviceArea]?.shortLabel ?? 'Nội ô'} · {ord.distanceKm} km ·{' '}
                {ord.webhookStatus === 'sent'
                  ? 'Đã gửi Tổng đài'
                  : ord.webhookStatus === 'fallback_zalo'
                  ? `Gửi qua Zalo ${ord.targetZaloFormatted}`
                  : `Lưu trên máy · Zalo ${ord.targetZaloFormatted}`}
              </p>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
              <a
                href={`https://zalo.me/${ord.targetZaloDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  onCopyOrder(ord);
                  onNotifyZaloOpen(ord.targetZaloFormatted);
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#f2c94c] px-3 py-2 text-xs font-bold text-[#070b06] hover:brightness-105"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Gửi Zalo
              </a>

              <button
                type="button"
                onClick={() => onReuseOrder(ord)}
                className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-[#070b06] px-3 py-2 text-xs font-semibold text-[#8bc53f] hover:border-[#8bc53f]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Đặt lại
              </button>

              <button
                type="button"
                aria-label={`Xóa đơn ${ord.orderCode}`}
                onClick={() => onDeleteOrder(ord.id)}
                className="ml-auto inline-flex h-11 w-11 items-center justify-center rounded-lg text-[#9cb496] hover:bg-white/5 hover:text-red-300"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
