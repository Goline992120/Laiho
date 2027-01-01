import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ExternalLink, MessageSquare, Phone, QrCode } from 'lucide-react';
import { BrandMascotLogo } from './components/BrandMascotLogo';
import { CustomerBookingForm } from './components/CustomerBookingForm';
import { CustomerContactsAndReviews } from './components/CustomerContactsAndReviews';
import { CustomerOrderHistory } from './components/CustomerOrderHistory';
import { CustomerPricingSection } from './components/CustomerPricingSection';
import { CustomerServiceGroups } from './components/CustomerServiceGroups';
import {
  CustomerOrderRecord,
  CustomerServiceGroupId,
  OrderPriority,
  ServiceAreaType,
  ServiceTypeId,
} from './types/shiper';
import {
  BRAND_CONTACTS,
  buildZaloLinks,
  calculateShippingBreakdown,
  CUSTOMER_SERVICE_GROUPS,
  DEFAULT_PRICING_CONFIG,
  detectRachGiaTimeSlot,
  loadCustomerOrderHistory,
  saveCustomerOrderHistory,
  submitCustomerOrderWebhook,
} from './utils/pricing';

function mapGroupToServiceType(groupId: CustomerServiceGroupId): ServiceTypeId {
  return groupId === 'port_airport_province' ? 'province_trip' : 'designated_driver_car';
}

export const App: React.FC = () => {
  const initialClock = useMemo(() => detectRachGiaTimeSlot(), []);
  const dispatchZaloLinks = useMemo(() => buildZaloLinks(BRAND_CONTACTS.dispatchZalo), []);
  const driverZaloLinks = useMemo(() => buildZaloLinks(BRAND_CONTACTS.hotlineDriver), []);

  // Synced Driver Booking State
  const [serviceGroupId, setServiceGroupId] = useState<CustomerServiceGroupId>('drunk_driver_247');
  const [serviceArea, setServiceArea] = useState<ServiceAreaType>('urban');
  const [priority, setPriority] = useState<OrderPriority>('priority');
  const [distanceKm, setDistanceKm] = useState<number>(3);
  const [pickupAddress, setPickupAddress] = useState('');
  const [dropoffAddress, setDropoffAddress] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [goodsNote, setGoodsNote] = useState('');
  const [heroQrError, setHeroQrError] = useState(false);

  const [orderHistory, setOrderHistory] = useState<CustomerOrderRecord[]>(() =>
    loadCustomerOrderHistory()
  );
  const [toastText, setToastText] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastText(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToastText(null), 2800);
  }, []);

  useEffect(() => {
    const syncHashTarget = () => {
      const hashMap: Record<string, string> = {
        '#pricing': 'bang-gia',
        '#services': 'dich-vu',
        '#booking': 'dat-don',
        '#bang-gia': 'bang-gia',
        '#dich-vu': 'dich-vu',
        '#dat-don': 'dat-don',
        '#lich-su': 'lich-su',
        '#lien-he': 'lien-he',
      };
      const targetId = hashMap[window.location.hash];
      if (!targetId) return;
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    };
    syncHashTarget();
    window.addEventListener('hashchange', syncHashTarget);
    return () => {
      window.removeEventListener('hashchange', syncHashTarget);
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const pricingConfig = DEFAULT_PRICING_CONFIG;

  const breakdown = useMemo(
    () =>
      calculateShippingBreakdown(
        distanceKm,
        'standard',
        'standard',
        0,
        pricingConfig,
        mapGroupToServiceType(serviceGroupId),
        serviceArea
      ),
    [distanceKm, pricingConfig, serviceGroupId, serviceArea]
  );

  const scrollToBooking = useCallback(() => {
    const el = document.getElementById('dat-don');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.requestAnimationFrame(() => {
      const input = document.getElementById('bk-pickup');
      if (input instanceof HTMLInputElement) {
        input.focus({ preventScroll: true });
      }
    });
  }, []);

  const handleSelectServiceGroup = useCallback(
    (nextGroupId: CustomerServiceGroupId, shouldScroll = false) => {
      setServiceGroupId(nextGroupId);
      const meta = CUSTOMER_SERVICE_GROUPS[nextGroupId];
      setServiceArea(meta.defaultArea);
      if (shouldScroll) {
        showToast(`Đã chọn gói: ${meta.indexLabel} ${meta.title}`);
        scrollToBooking();
      }
    },
    [scrollToBooking, showToast]
  );

  const copyTextToClipboard = useCallback(
    async (text: string, customToast?: string) => {
      const fallbackCopy = () => {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.top = '-9999px';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(textarea);
        if (!ok) {
          throw new Error('Fallback copy failed');
        }
      };

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          try {
            await navigator.clipboard.writeText(text);
          } catch {
            fallbackCopy();
          }
        } else {
          fallbackCopy();
        }
        showToast(customToast || 'Đã sao chép phiếu đặt tài xế!');
      } catch {
        showToast('Không thể tự sao chép, vui lòng kiểm tra quyền clipboard.');
      }
    },
    [showToast]
  );

  const handleSubmitOrder = useCallback(
    async (draft: CustomerOrderRecord): Promise<CustomerOrderRecord> => {
      // Update local history immediately (0ms perceived latency)
      setOrderHistory((prev) => {
        const updated = [draft, ...prev.filter((o) => o.id !== draft.id)].slice(0, 30);
        saveCustomerOrderHistory(updated);
        return updated;
      });

      const deliveryStatus =
        draft.webhookStatus === 'fallback_zalo'
          ? 'fallback_zalo'
          : await submitCustomerOrderWebhook(draft);

      const finalRecord: CustomerOrderRecord = {
        ...draft,
        webhookStatus: deliveryStatus,
      };

      if (deliveryStatus !== draft.webhookStatus) {
        setOrderHistory((prev) => {
          const updated = prev.map((o) => (o.id === finalRecord.id ? finalRecord : o));
          saveCustomerOrderHistory(updated);
          return updated;
        });
      }

      return finalRecord;
    },
    []
  );

  const handleReuseOrder = useCallback(
    (ord: CustomerOrderRecord) => {
      setServiceGroupId(ord.serviceGroupId);
      setServiceArea(ord.serviceArea);
      setPriority(ord.priority);
      setDistanceKm(ord.distanceKm);
      setPickupAddress(ord.pickupAddress);
      setDropoffAddress(ord.dropoffAddress);
      setCustomerName(ord.customerName);
      setCustomerPhone(ord.customerPhone);
      setGoodsNote(ord.goodsNote);
      showToast(`Đã nạp lại thông tin đơn #${ord.orderCode}!`);
      scrollToBooking();
    },
    [scrollToBooking, showToast]
  );

  const handleDeleteHistoryItem = useCallback(
    (id: string) => {
      setOrderHistory((prev) => {
        const next = prev.filter((item) => item.id !== id);
        saveCustomerOrderHistory(next);
        return next;
      });
      showToast('Đã xóa đơn khỏi lịch sử trình duyệt.');
    },
    [showToast]
  );

  const handleClearHistory = useCallback(() => {
    setOrderHistory([]);
    saveCustomerOrderHistory([]);
    showToast('Đã xóa toàn bộ lịch sử đơn tạm.');
  }, [showToast]);

  const handleNotifyZaloOpen = useCallback(
    (digitsFormatted: string) => {
      showToast(`Đã sao chép phiếu & mở Zalo ${digitsFormatted} — chỉ cần Dán & Gửi!`);
    },
    [showToast]
  );

  return (
    <div className="safe-screen overflow-x-clip bg-[#070b06] text-[#eef5ea]">
      {/* Sticky Top Bar — Strict 3-zone contract + iPhone notch/Dynamic Island safe-top */}
      <header className="sticky top-0 z-30 safe-top border-b border-[#8bc53f]/20 bg-[#070b06]/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 sm:gap-8 sm:px-6">
          <a href="#top" className="shrink-0 whitespace-nowrap">
            <BrandMascotLogo size={44} showWordmark />
          </a>

          <nav
            aria-label="Điều hướng chính"
            className="hidden items-center gap-6 text-sm font-medium text-[#9cb496] md:flex"
          >
            <a
              href="#bang-gia"
              className="whitespace-nowrap shrink-0 py-2 transition-colors hover:text-[#eef5ea]"
            >
              Bảng giá
            </a>
            <a
              href="#dich-vu"
              className="whitespace-nowrap shrink-0 py-2 transition-colors hover:text-[#eef5ea]"
            >
              Dịch vụ
            </a>
            <a
              href="#dat-don"
              className="whitespace-nowrap shrink-0 py-2 transition-colors hover:text-[#eef5ea]"
            >
              Đặt tài xế
            </a>
            {orderHistory.length > 0 && (
              <a
                href="#lich-su"
                className="whitespace-nowrap shrink-0 py-2 transition-colors hover:text-[#eef5ea]"
              >
                Đơn đã lưu
              </a>
            )}
            <a
              href="#lien-he"
              className="whitespace-nowrap shrink-0 py-2 transition-colors hover:text-[#eef5ea]"
            >
              Liên hệ
            </a>
          </nav>

          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={scrollToBooking}
              className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl bg-[#8bc53f] px-4 py-2.5 text-xs font-extrabold text-[#070b06] transition hover:brightness-105"
            >
              Đặt tài xế
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="safe-main-pb mx-auto max-w-6xl space-y-7 px-4 pt-5 sm:px-6">
        {/* 1. Brand Hero with Phone Contacts + QR Code + Primary CTA */}
        <section className="rounded-2xl border border-[#8bc53f]/25 bg-gradient-to-br from-[#111a10] via-[#152113] to-[#0f170e] p-4 sm:p-6">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div className="max-w-3xl space-y-2.5">
              <p className="text-xs font-medium leading-relaxed text-[#9cb496] sm:text-sm">
                <span className="font-bold text-[#8bc53f]">Rạch Giá, An Giang / Kiên Giang</span>
                <span aria-hidden="true"> · </span>
                <span>
                  Hoạt động 07:00 – 00:00 ({initialClock.isOperatingHours ? 'Đang hoạt động' : 'Ngoài giờ'})
                </span>
                <span aria-hidden="true"> · </span>
                <span className="font-semibold text-[#f2c94c]">Lái xe hộ 24/7</span>
                <span aria-hidden="true"> · </span>
                <span>Đúng là chạy</span>
              </p>

              <h1 className="text-balance text-2xl font-extrabold tracking-tight text-[#eef5ea] sm:text-4xl">
                <span className="text-[#f2c94c]">Lái xe hộ an toàn</span> Ô tô &amp; Xe máy
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-[#cde0c8]">
                Xem bảng giá minh bạch bên dưới và gửi đơn đặt tài xế về tổng đài chỉ trong 15 giây.
                Có mặt sau 10 phút tại Rạch Giá, đưa bạn và chính chiếc xe của bạn về nhà an toàn 24/7.
              </p>

              {/* Quick direct contacts — unboxed metadata links */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-1 text-xs tabular-nums">
                <a
                  href={`tel:${BRAND_CONTACTS.hotlineDriver}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 font-bold text-[#f2c94c] hover:underline sm:min-h-0"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Hotline &amp; Zalo Lái xe hộ 24/7: {driverZaloLinks.formattedDigits}
                </a>
                <span aria-hidden="true" className="hidden text-white/20 sm:inline">
                  ·
                </span>
                <a
                  href={`tel:${BRAND_CONTACTS.hotlineOrder}`}
                  className="inline-flex min-h-[44px] items-center font-bold text-[#8bc53f] hover:underline sm:min-h-0"
                >
                  Tổng đài điều phối: {BRAND_CONTACTS.hotlineOrderFormatted}
                </a>
                <span aria-hidden="true" className="hidden text-white/20 sm:inline">
                  ·
                </span>
                <a
                  href={dispatchZaloLinks.directChatUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleNotifyZaloOpen(dispatchZaloLinks.formattedDigits)}
                  className="inline-flex min-h-[44px] items-center gap-1 font-bold text-[#cde0c8] hover:text-[#eef5ea] hover:underline sm:min-h-0"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-[#8bc53f]" />
                  Zalo: {dispatchZaloLinks.formattedDigits}
                </a>
                {BRAND_CONTACTS.tiktokHandle && (
                  <>
                    <span aria-hidden="true" className="hidden text-white/20 sm:inline">
                      ·
                    </span>
                    <a
                      href={BRAND_CONTACTS.tiktokUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1 font-semibold text-[#9cb496] hover:text-[#eef5ea] hover:underline sm:min-h-0"
                    >
                      <ExternalLink className="h-3 w-3" />
                      {BRAND_CONTACTS.tiktokHandle}
                    </a>
                  </>
                )}
              </div>
            </div>

            {/* Hero Right: QR Code + Đặt tài xế ngay (no estimated fare clutter) */}
            <div className="flex shrink-0 flex-row items-center justify-between gap-4 border-t border-white/10 pt-4 sm:justify-start lg:flex-col lg:items-center lg:border-t-0 lg:border-l lg:border-white/10 lg:pl-6 lg:pt-0">
              <div className="flex items-center gap-3 lg:flex-col lg:gap-1.5">
                <div className="rounded-xl bg-white p-1.5 shadow-md">
                  {!heroQrError ? (
                    <img
                      src={BRAND_CONTACTS.qrImagePath}
                      alt="Mã QR kết nối nhanh Zalo Lái xe hộ 24/7 Rạch Giá"
                      loading="eager"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroQrError(true)}
                      className="h-20 w-20 object-contain sm:h-24 sm:w-24"
                    />
                  ) : (
                    <div className="flex h-20 w-20 flex-col items-center justify-center rounded-lg border border-dashed border-slate-400 bg-slate-50 px-1 text-center text-[10px] font-bold text-slate-700 sm:h-24 sm:w-24">
                      <QrCode className="mb-1 h-6 w-6 text-slate-600" />
                      <span>{driverZaloLinks.formattedDigits}</span>
                    </div>
                  )}
                </div>
                <div className="text-left lg:text-center">
                  <div className="text-xs font-bold text-[#eef5ea]">Quét mã QR Zalo</div>
                  <div className="text-[11px] text-[#9cb496] tabular-nums">
                    {driverZaloLinks.formattedDigits}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={scrollToBooking}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#f2c94c] px-5 py-3 text-xs font-extrabold text-[#070b06] transition hover:brightness-105"
              >
                Đặt tài xế ngay
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* 2. Pricing Tables (No estimator clutter) */}
        <CustomerPricingSection
          pricingConfig={pricingConfig}
          serviceArea={serviceArea}
          onChangeServiceArea={setServiceArea}
          onJumpToBooking={scrollToBooking}
        />

        {/* 3. 4 Designated-Driver Packages */}
        <CustomerServiceGroups
          selectedGroupId={serviceGroupId}
          onSelectGroup={(gid) => handleSelectServiceGroup(gid, true)}
        />

        {/* 4. Designated-Driver Booking Form */}
        <CustomerBookingForm
          pickupAddress={pickupAddress}
          dropoffAddress={dropoffAddress}
          customerName={customerName}
          customerPhone={customerPhone}
          serviceGroupId={serviceGroupId}
          serviceArea={serviceArea}
          priority={priority}
          distanceKm={distanceKm}
          goodsNote={goodsNote}
          breakdown={breakdown}
          onChangePickupAddress={setPickupAddress}
          onChangeDropoffAddress={setDropoffAddress}
          onChangeCustomerName={setCustomerName}
          onChangeCustomerPhone={setCustomerPhone}
          onChangeServiceGroup={(gid) => handleSelectServiceGroup(gid, false)}
          onChangeServiceArea={setServiceArea}
          onChangeDistanceKm={setDistanceKm}
          onChangeGoodsNote={setGoodsNote}
          onSubmitOrder={handleSubmitOrder}
          onCopyText={copyTextToClipboard}
          onNotifyZaloOpen={handleNotifyZaloOpen}
        />

        {/* 5. Browser Order History (shown when orders exist) */}
        <CustomerOrderHistory
          orders={orderHistory}
          onCopyOrder={(ord) =>
            void copyTextToClipboard(
              ord.formattedMessage,
              `Đã sao chép phiếu #${ord.orderCode}!`
            )
          }
          onReuseOrder={handleReuseOrder}
          onDeleteOrder={handleDeleteHistoryItem}
          onClearHistory={handleClearHistory}
          onNotifyZaloOpen={handleNotifyZaloOpen}
        />

        {/* 6. Direct Contacts & Customer Reviews */}
        <CustomerContactsAndReviews onNotifyZaloOpen={handleNotifyZaloOpen} />

        {/* Quiet Footer */}
        <footer className="border-t border-white/10 pt-5 text-xs text-[#9cb496]">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <span className="font-bold text-[#eef5ea]">Lái xe hộ 24/7</span> · Rạch Giá, An Giang / Kiên Giang &amp; Miền Tây
            </div>
            <div className="flex flex-wrap items-center gap-4 tabular-nums">
              <a href="#bang-gia" className="hover:text-[#eef5ea]">
                Bảng giá
              </a>
              <a href="#dich-vu" className="hover:text-[#eef5ea]">
                Dịch vụ
              </a>
              <a href="#dat-don" className="hover:text-[#eef5ea]">
                Đặt tài xế
              </a>
              <span>
                <a href={`tel:${BRAND_CONTACTS.hotlineDriver}`} className="font-bold text-[#f2c94c] hover:underline">
                  {driverZaloLinks.formattedDigits}
                </a>
                {' / '}
                <a href={`tel:${BRAND_CONTACTS.hotlineOrder}`} className="font-bold text-[#8bc53f] hover:underline">
                  {BRAND_CONTACTS.hotlineOrderFormatted}
                </a>
              </span>
            </div>
          </div>
        </footer>
      </main>

      {/* Floating Toast */}
      {toastText && (
        <div
          role="status"
          className="safe-toast-bottom fixed z-40 max-w-[calc(100vw-2rem)] rounded-xl border border-[#8bc53f]/50 bg-[#111a10] px-4 py-2.5 text-xs font-bold text-[#eef5ea] shadow-xl"
        >
          {toastText}
        </div>
      )}
    </div>
  );
};

export default App;
