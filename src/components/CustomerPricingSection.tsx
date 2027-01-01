import React from 'react';
import { Car, MapPin } from 'lucide-react';
import { PricingConfig, ServiceAreaType } from '../types/shiper';
import { formatVnd } from '../utils/pricing';

interface CustomerPricingSectionProps {
  pricingConfig: PricingConfig;
  serviceArea: ServiceAreaType;
  onChangeServiceArea: (area: ServiceAreaType) => void;
  onJumpToBooking: () => void;
}

export const CustomerPricingSection: React.FC<CustomerPricingSectionProps> = ({
  pricingConfig,
  serviceArea,
  onChangeServiceArea,
  onJumpToBooking,
}) => {
  return (
    <section id="bang-gia" aria-labelledby="pricing-heading" className="relative scroll-mt-20 space-y-4">
      <span id="pricing" className="sr-only scroll-mt-20" aria-hidden="true" />
      <div>
        <h2 id="pricing-heading" className="text-xl font-extrabold tracking-tight text-[#eef5ea] sm:text-2xl">
          Bảng giá niêm yết
        </h2>
        <p className="mt-1 text-xs text-[#9cb496] sm:text-sm">
          Biết trước giá, không phụ phí ẩn — Áp dụng đồng nhất cho Lái xe hộ Ô tô &amp; Xe máy
        </p>
      </div>

      {/* Transparent Pricing Tables (Urban & Suburban) */}
      <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2">
        {/* Urban Table */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#8bc53f]/25 bg-[#111a10] p-4 sm:p-5">
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
              <div>
                <h3 className="text-base font-extrabold text-[#eef5ea]">
                  Bảng giá Nội ô Rạch Giá
                </h3>
                <p className="text-xs text-[#9cb496]">Lái xe hộ nội ô</p>
              </div>
              <MapPin className="h-4 w-4 shrink-0 text-[#8bc53f]" />
            </div>

            <table className="mt-2.5 w-full text-left text-xs tabular-nums sm:text-[13px]">
              <thead>
                <tr className="border-b border-white/10 text-[#9cb496]">
                  <th className="py-2 font-semibold">Cự ly</th>
                  <th className="py-2 text-right font-semibold">Mức cước</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                <tr>
                  <td className="py-2 text-[#eef5ea]">Dưới 3 km</td>
                  <td className="py-2 text-right font-extrabold text-[#8bc53f]">
                    {formatVnd(pricingConfig.under3KmFee)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-[#eef5ea]">Trong {pricingConfig.baseKm} km (3–5 km)</td>
                  <td className="py-2 text-right font-extrabold text-[#f2c94c]">
                    {formatVnd(pricingConfig.baseFee)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-[#eef5ea]">Từ km thứ {pricingConfig.baseKm + 1} trở đi</td>
                  <td className="py-2 text-right font-extrabold text-[#f2c94c]">
                    +{formatVnd(pricingConfig.perKmFee)} / km
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-[#cde0c8]">Ví dụ 7 km nội ô</td>
                  <td className="py-2 text-right font-semibold text-[#cde0c8]">
                    {formatVnd(pricingConfig.baseFee + pricingConfig.perKmFee * 2)} (120k + 2×15k)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <button
            type="button"
            onClick={() => {
              onChangeServiceArea('urban');
              onJumpToBooking();
            }}
            className={`mt-3 min-h-[44px] w-full rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
              serviceArea === 'urban'
                ? 'border-[#8bc53f] bg-[#8bc53f]/15 text-[#8bc53f]'
                : 'border-white/15 bg-[#0a1009] text-[#cde0c8] hover:border-[#8bc53f]/50'
            }`}
          >
            Đặt chuyến Nội ô (100k – 120k)
          </button>
        </div>

        {/* Suburban & Long Distance Table */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#f2c94c]/25 bg-[#111a10] p-4 sm:p-5">
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
              <div>
                <h3 className="text-base font-extrabold text-[#eef5ea]">
                  Bảng giá Ngoại ô &amp; Đường dài
                </h3>
                <p className="text-xs text-[#9cb496]">Vùng ven · Liên huyện · Đi tỉnh</p>
              </div>
              <Car className="h-4 w-4 shrink-0 text-[#f2c94c]" />
            </div>

            <table className="mt-2.5 w-full text-left text-xs tabular-nums sm:text-[13px]">
              <thead>
                <tr className="border-b border-white/10 text-[#9cb496]">
                  <th className="py-2 font-semibold">Khu vực &amp; Cự ly</th>
                  <th className="py-2 text-right font-semibold">Mức cước</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                <tr>
                  <td className="py-2 text-[#eef5ea]">Ngoại ô (Trong {pricingConfig.baseKm} km đầu)</td>
                  <td className="py-2 text-right font-extrabold text-[#8bc53f]">
                    {formatVnd(pricingConfig.suburbanFee)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-[#eef5ea]">Từ km thứ {pricingConfig.baseKm + 1} trở đi</td>
                  <td className="py-2 text-right font-extrabold text-[#f2c94c]">
                    {formatVnd(pricingConfig.suburbanFee)} + {formatVnd(pricingConfig.perKmFee)}/km
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-[#cde0c8]">Ví dụ 8 km ngoại ô</td>
                  <td className="py-2 text-right font-semibold text-[#cde0c8]">
                    {formatVnd(pricingConfig.suburbanFee + pricingConfig.perKmFee * 3)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-[#eef5ea]">Đi tỉnh An Giang &amp; Miền Tây</td>
                  <td className="py-2 text-right font-semibold text-[#cde0c8]">
                    Theo km hoặc thỏa thuận
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <button
            type="button"
            onClick={() => {
              onChangeServiceArea('suburban');
              onJumpToBooking();
            }}
            className={`mt-3 min-h-[44px] w-full rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
              serviceArea === 'suburban'
                ? 'border-[#f2c94c] bg-[#f2c94c]/15 text-[#f2c94c]'
                : 'border-white/15 bg-[#0a1009] text-[#cde0c8] hover:border-[#f2c94c]/50'
            }`}
          >
            Đặt chuyến Ngoại ô (150k+)
          </button>
        </div>
      </div>
    </section>
  );
};
