import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  MessageSquare,
  Navigation,
  Phone,
  Send,
} from 'lucide-react';
import {
  CustomerOrderRecord,
  CustomerServiceGroupId,
  OrderPriority,
  ServiceAreaType,
  ShippingBreakdown,
} from '../types/shiper';
import {
  clampDistanceKm,
  CUSTOMER_SERVICE_GROUPS,
  formatCustomerBookingMessage,
  formatVnd,
  generateOrderCode,
  getTargetZaloForGroup,
  isValidVietnamesePhone,
  sanitizePhoneInput,
  SERVICE_AREA_CATALOG,
} from '../utils/pricing';
import { estimateRachGiaDistanceKm, RACH_GIA_LANDMARKS } from '../utils/rachGiaGeo';

interface CustomerBookingFormProps {
  pickupAddress: string;
  dropoffAddress: string;
  customerName: string;
  customerPhone: string;
  serviceGroupId: CustomerServiceGroupId;
  serviceArea: ServiceAreaType;
  priority: OrderPriority;
  distanceKm: number;
  goodsNote: string;
  breakdown: ShippingBreakdown;
  onChangePickupAddress: (val: string) => void;
  onChangeDropoffAddress: (val: string) => void;
  onChangeCustomerName: (val: string) => void;
  onChangeCustomerPhone: (val: string) => void;
  onChangeServiceGroup: (groupId: CustomerServiceGroupId) => void;
  onChangeServiceArea: (area: ServiceAreaType) => void;
  onChangeDistanceKm: (km: number) => void;
  onChangeGoodsNote: (val: string) => void;
  onSubmitOrder: (record: CustomerOrderRecord) => Promise<CustomerOrderRecord>;
  onCopyText: (text: string, customToast?: string) => Promise<void>;
  onNotifyZaloOpen: (digitsFormatted: string) => void;
}

const SERVICE_GROUP_LIST: CustomerServiceGroupId[] = [
  'drunk_driver_247',
  'safe_drive_home',
  'hourly_daily_driver',
  'port_airport_province',
];

function syncCopyToClipboard(text: string): boolean {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      void navigator.clipboard.writeText(text).catch(() => undefined);
    }
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus({ preventScroll: true });
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

export const CustomerBookingForm: React.FC<CustomerBookingFormProps> = ({
  pickupAddress,
  dropoffAddress,
  customerName,
  customerPhone,
  serviceGroupId,
  serviceArea,
  priority,
  distanceKm,
  goodsNote,
  breakdown,
  onChangePickupAddress,
  onChangeDropoffAddress,
  onChangeCustomerName,
  onChangeCustomerPhone,
  onChangeServiceGroup,
  onChangeServiceArea,
  onChangeDistanceKm,
  onChangeGoodsNote,
  onSubmitOrder,
  onCopyText,
  onNotifyZaloOpen,
}) => {
  const [formError, setFormError] = useState<string | null>(null);
  const [lastSubmitted, setLastSubmitted] = useState<CustomerOrderRecord | null>(null);
  const [kmDraft, setKmDraft] = useState<string>(String(distanceKm));
  const zaloRedirectRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    setKmDraft(String(distanceKm));
  }, [distanceKm]);

  const handleKmInputChange = (raw: string) => {
    setKmDraft(raw);
    if (!raw.trim()) return;
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed >= 1) {
      onChangeDistanceKm(clampDistanceKm(parsed));
    }
  };

  const handleKmInputBlur = () => {
    const parsed = Number(kmDraft);
    const next = clampDistanceKm(parsed);
    onChangeDistanceKm(next);
    setKmDraft(String(next));
  };

  const estimatedGeoKm = useMemo(
    () => estimateRachGiaDistanceKm(pickupAddress, dropoffAddress),
    [pickupAddress, dropoffAddress]
  );

  const targetZalo = useMemo(
    () => getTargetZaloForGroup(serviceGroupId),
    [serviceGroupId]
  );

  const validateFields = (): string | null => {
    const focusInvalid = (id: string) => {
      const el = document.getElementById(id);
      if (el instanceof HTMLElement) el.focus();
    };
    if (!pickupAddress.trim()) {
      focusInvalid('bk-pickup');
      return 'Vui lòng nhập Điểm đón xe.';
    }
    if (!dropoffAddress.trim()) {
      focusInvalid('bk-dropoff');
      return 'Vui lòng nhập Điểm đến.';
    }
    if (!customerName.trim()) {
      focusInvalid('bk-name');
      return 'Vui lòng nhập Họ và tên để tài xế tiện liên hệ.';
    }
    if (!customerPhone.trim()) {
      focusInvalid('bk-phone');
      return 'Vui lòng nhập Số điện thoại đặt tài xế.';
    }
    if (!isValidVietnamesePhone(customerPhone)) {
      focusInvalid('bk-phone');
      return 'Số điện thoại chưa đúng chuẩn Việt Nam (VD: 0839 190 963 hoặc 0949 899 681).';
    }
    return null;
  };

  const buildOrderRecord = (): CustomerOrderRecord => {
    const orderCode = generateOrderCode();
    const now = new Date();
    const groupMeta = CUSTOMER_SERVICE_GROUPS[serviceGroupId];
    const formattedMessage = formatCustomerBookingMessage({
      orderCode,
      serviceGroupId,
      serviceArea,
      priority,
      distanceKm,
      breakdown,
      customerName,
      customerPhone,
      pickupAddress,
      dropoffAddress,
      goodsNote,
    });

    return {
      id: `drv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      orderCode,
      createdAtIso: now.toISOString(),
      createdAtDisplay: now.toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
      }),
      customerName: customerName.trim().slice(0, 80),
      customerPhone: customerPhone.trim().slice(0, 20),
      pickupAddress: pickupAddress.trim().slice(0, 180),
      dropoffAddress: dropoffAddress.trim().slice(0, 180),
      serviceGroupId,
      serviceLabel: `${groupMeta.indexLabel} ${groupMeta.title}`,
      serviceArea,
      priority,
      distanceKm,
      estimatedFee: breakdown.shippingTotal,
      tierLabel: breakdown.tierLabel,
      goodsNote: goodsNote.trim().slice(0, 300),
      targetZaloDigits: targetZalo.digits,
      targetZaloFormatted: targetZalo.formattedDigits,
      webhookStatus: 'local_only',
      formattedMessage,
    };
  };

  const handlePrimarySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateFields();
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);

    const draft = buildOrderRecord();

    // 1. Copy immediately inside user gesture so clipboard works 100% on iOS/Android
    syncCopyToClipboard(draft.formattedMessage);

    // 2. Show confirmation immediately (0ms perceived latency)
    setLastSubmitted(draft);
    onNotifyZaloOpen(targetZalo.formattedDigits);

    // 3. Open Zalo chat for tổng đài phone synchronously inside user gesture (no window.open)
    if (zaloRedirectRef.current) {
      zaloRedirectRef.current.href = targetZalo.directChatUrl;
      zaloRedirectRef.current.click();
    }

    // 4. Send to dispatch server & update saved history in background without blocking
    void onSubmitOrder(draft).then((saved) => {
      setLastSubmitted(saved);
    });
  };

  return (
    <section id="dat-don" aria-labelledby="booking-heading" className="relative scroll-mt-20">
      <span id="booking" className="sr-only scroll-mt-20" aria-hidden="true" />
      <div className="rounded-2xl border border-[#8bc53f]/30 bg-[#111a10] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
          <div>
            <h2 id="booking-heading" className="text-xl font-extrabold tracking-tight text-[#eef5ea] sm:text-2xl">
              Đăng ký đặt tài xế về máy chủ tổng đài
            </h2>
            <p className="mt-0.5 text-xs text-[#9cb496]">
              Gửi thông tin trực tiếp để tổng đài điều tài xế gần nhất (có mặt sau ~10 phút tại Rạch Giá)
            </p>
          </div>
          <div className="text-left tabular-nums sm:text-right">
            <div className="text-[11px] text-[#9cb496]">Cước ước tính</div>
            <div className="text-2xl font-extrabold text-[#f2c94c]">
              {formatVnd(breakdown.shippingTotal)}
            </div>
          </div>
        </div>

        <form onSubmit={handlePrimarySubmit} noValidate className="mt-4 space-y-4">
          {/* Addresses */}
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            <div>
              <label htmlFor="bk-pickup" className="block text-xs font-bold text-[#eef5ea]">
                Điểm đón xe <span className="text-[#f2c94c]">*</span>
              </label>
              <input
                id="bk-pickup"
                list="rach-gia-places"
                type="text"
                maxLength={180}
                required
                value={pickupAddress}
                onChange={(e) => {
                  onChangePickupAddress(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="VD: Quán ăn, Nhà hàng, Đường 3/2, Trung tâm Rạch Giá..."
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#070b06] px-3.5 py-2.5 text-base text-[#eef5ea] placeholder-[#687e64] focus:border-[#8bc53f] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="bk-dropoff" className="block text-xs font-bold text-[#eef5ea]">
                  Điểm đến <span className="text-[#f2c94c]">*</span>
                </label>
                {estimatedGeoKm !== null && estimatedGeoKm !== distanceKm && (
                  <button
                    type="button"
                    onClick={() => onChangeDistanceKm(clampDistanceKm(estimatedGeoKm))}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#f2c94c] underline tabular-nums hover:brightness-110"
                  >
                    <Navigation className="h-3 w-3" />
                    Ước tính tuyến ~{estimatedGeoKm} km
                  </button>
                )}
              </div>
              <input
                id="bk-dropoff"
                list="rach-gia-places"
                type="text"
                maxLength={180}
                required
                value={dropoffAddress}
                onChange={(e) => {
                  onChangeDropoffAddress(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="VD: KĐT Phú Cường, Lấn Biển, Rạch Sỏi, Minh Lương..."
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#070b06] px-3.5 py-2.5 text-base text-[#eef5ea] placeholder-[#687e64] focus:border-[#8bc53f] focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <datalist id="rach-gia-places">
            {RACH_GIA_LANDMARKS.map((lm) => (
              <option key={lm.id} value={lm.name} />
            ))}
          </datalist>

          {/* Customer Name & Phone */}
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            <div>
              <label htmlFor="bk-name" className="block text-xs font-bold text-[#eef5ea]">
                Họ và tên <span className="text-[#f2c94c]">*</span>
              </label>
              <input
                id="bk-name"
                type="text"
                maxLength={80}
                required
                value={customerName}
                onChange={(e) => {
                  onChangeCustomerName(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="Tên khách hàng hoặc người đặt xe"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#070b06] px-3.5 py-2.5 text-base text-[#eef5ea] placeholder-[#687e64] focus:border-[#8bc53f] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label htmlFor="bk-phone" className="block text-xs font-bold text-[#eef5ea]">
                Số điện thoại <span className="text-[#f2c94c]">*</span>
              </label>
              <input
                id="bk-phone"
                type="tel"
                inputMode="tel"
                maxLength={16}
                required
                value={customerPhone}
                onChange={(e) => {
                  onChangeCustomerPhone(sanitizePhoneInput(e.target.value, 16));
                  if (formError) setFormError(null);
                }}
                placeholder="VD: 0839 190 963"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#070b06] px-3.5 py-2.5 text-base text-[#eef5ea] placeholder-[#687e64] tabular-nums focus:border-[#8bc53f] focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          {/* Driver Package + Area + Distance */}
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
            <div>
              <label htmlFor="bk-service" className="block text-xs font-bold text-[#eef5ea]">
                Gói lái xe hộ
              </label>
              <select
                id="bk-service"
                value={serviceGroupId}
                onChange={(e) => onChangeServiceGroup(e.target.value as CustomerServiceGroupId)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#070b06] px-3.5 py-2.5 text-base font-semibold text-[#eef5ea] focus:border-[#8bc53f] focus:outline-none sm:text-sm"
              >
                {SERVICE_GROUP_LIST.map((gid) => {
                  const g = CUSTOMER_SERVICE_GROUPS[gid];
                  return (
                    <option key={gid} value={gid}>
                      {g.indexLabel} {g.title}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <span className="block text-xs font-bold text-[#eef5ea]">Khu vực áp dụng cước</span>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onChangeServiceArea('urban')}
                  className={`min-h-[44px] whitespace-nowrap rounded-xl border px-2.5 py-2.5 text-xs font-bold transition-colors ${
                    serviceArea === 'urban'
                      ? 'border-[#8bc53f] bg-[#8bc53f]/20 text-[#8bc53f]'
                      : 'border-white/15 bg-[#070b06] text-[#9cb496] hover:border-[#8bc53f]/40'
                  }`}
                >
                  Nội ô (100k–120k)
                </button>
                <button
                  type="button"
                  onClick={() => onChangeServiceArea('suburban')}
                  className={`min-h-[44px] whitespace-nowrap rounded-xl border px-2.5 py-2.5 text-xs font-bold transition-colors ${
                    serviceArea === 'suburban'
                      ? 'border-[#f2c94c] bg-[#f2c94c]/20 text-[#f2c94c]'
                      : 'border-white/15 bg-[#070b06] text-[#9cb496] hover:border-[#f2c94c]/40'
                  }`}
                >
                  Ngoại ô (150k)
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="bk-km" className="block text-xs font-bold text-[#eef5ea]">
                Số km ước tính
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Giảm 1 km"
                  onClick={() => onChangeDistanceKm(clampDistanceKm(distanceKm - 1))}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#070b06] text-base font-bold text-[#eef5ea] hover:border-[#8bc53f]"
                >
                  -
                </button>
                <input
                  id="bk-km"
                  type="number"
                  inputMode="decimal"
                  min={1}
                  max={50}
                  step={0.5}
                  value={kmDraft}
                  onChange={(e) => handleKmInputChange(e.target.value)}
                  onBlur={handleKmInputBlur}
                  className="h-11 w-20 rounded-xl border border-[#8bc53f]/40 bg-[#070b06] px-2 text-center text-base font-extrabold text-[#8bc53f] tabular-nums focus:border-[#8bc53f] focus:outline-none sm:text-sm"
                />
                <button
                  type="button"
                  aria-label="Tăng 1 km"
                  onClick={() => onChangeDistanceKm(clampDistanceKm(distanceKm + 1))}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#070b06] text-base font-bold text-[#eef5ea] hover:border-[#8bc53f]"
                >
                  +
                </button>
                <div className="flex-1 text-right text-xs font-extrabold text-[#f2c94c] tabular-nums">
                  {formatVnd(breakdown.shippingTotal)}
                </div>
              </div>
            </div>
          </div>

          {/* Compact Optional Note */}
          <div>
            <label htmlFor="bk-note" className="block text-xs font-bold text-[#eef5ea]">
              Ghi chú (tuỳ chọn)
            </label>
            <input
              id="bk-note"
              type="text"
              maxLength={300}
              value={goodsNote}
              onChange={(e) => onChangeGoodsNote(e.target.value)}
              placeholder="VD: Giờ đón dự kiến, điểm hẹn trước quán..."
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#070b06] px-3.5 py-2.5 text-base text-[#eef5ea] placeholder-[#687e64] focus:border-[#8bc53f] focus:outline-none sm:text-sm"
            />
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-200"
            >
              {formError}
            </div>
          )}

          {/* Single Unified Primary Action: Send to Server + Copy + Open Zalo */}
          <div className="border-t border-white/10 pt-4">
            <button
              type="submit"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#8bc53f] px-5 py-3 text-sm font-extrabold text-[#070b06] transition hover:brightness-105 active:scale-[0.99]"
            >
              <Send className="h-4 w-4" />
              Gửi Đơn Về Tổng Đài
            </button>
            <p className="mt-2 text-center text-xs text-[#9cb496] tabular-nums">
              Tự động gửi về tổng đài, sao chép sẵn phiếu &amp; mở Zalo {targetZalo.formattedDigits} để bạn dán và gửi ngay.
            </p>
            <a
              ref={zaloRedirectRef}
              href={targetZalo.directChatUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
            >
              Mở Zalo Tổng đài
            </a>
          </div>
        </form>

        {/* Confirmation Banner after Submission */}
        {lastSubmitted && (
          <div
            role="status"
            className="mt-4 rounded-xl border border-[#8bc53f]/45 bg-[#070b06] p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-extrabold text-[#8bc53f]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    Đã tạo &amp; sao chép đơn{' '}
                    <span className="font-mono text-[#f2c94c]">#{lastSubmitted.orderCode}</span>
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#cde0c8]">
                  {lastSubmitted.webhookStatus === 'sent'
                    ? 'Đơn đã gửi về máy chủ Tổng đài và sao chép sẵn — chỉ cần dán vào ô chat Zalo & bấm Gửi.'
                    : 'Phiếu đã được sao chép sẵn — hãy bấm Dán (Ctrl+V / Nhấn giữ → Dán) vào ô chat Zalo và bấm Gửi ngay.'}
                </p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#9cb496] tabular-nums">
                  <span>{lastSubmitted.serviceLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{SERVICE_AREA_CATALOG[lastSubmitted.serviceArea].shortLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lastSubmitted.distanceKm} km</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-bold text-[#f2c94c]">
                    {formatVnd(lastSubmitted.estimatedFee)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <a
                  href={`https://zalo.me/${lastSubmitted.targetZaloDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    syncCopyToClipboard(lastSubmitted.formattedMessage);
                    onNotifyZaloOpen(lastSubmitted.targetZaloFormatted);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#f2c94c] px-3.5 py-2.5 text-xs font-extrabold text-[#070b06] hover:brightness-105"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  Mở lại Zalo {lastSubmitted.targetZaloFormatted}
                </a>
                <a
                  href={`tel:${lastSubmitted.targetZaloDigits}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-[#111a10] px-3.5 py-2.5 text-xs font-bold text-[#eef5ea] hover:border-[#8bc53f]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#8bc53f]" />
                  Gọi ngay
                </a>
                <button
                  type="button"
                  onClick={() =>
                    void onCopyText(
                      lastSubmitted.formattedMessage,
                      `Đã sao chép phiếu #${lastSubmitted.orderCode}!`
                    )
                  }
                  className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-[#111a10] px-3.5 py-2.5 text-xs font-bold text-[#eef5ea] hover:border-[#8bc53f]"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Chép lại
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
