import React from 'react';
import { ExternalLink, MessageSquare, Phone, Star } from 'lucide-react';
import { BRAND_CONTACTS, buildZaloLinks } from '../utils/pricing';

interface CustomerContactsAndReviewsProps {
  onNotifyZaloOpen: (digitsFormatted: string) => void;
}

const CUSTOMER_REVIEWS = [
  {
    quote:
      'Dịch vụ tuyệt vời! Tài xế lái xe hộ rất lịch sự, chạy êm và chuyên nghiệp, có mặt chỉ sau 10 phút tại Rạch Giá.',
    author: 'Nguyễn Minh Hoàng',
    location: 'Khách hàng, Rạch Giá',
  },
  {
    quote:
      'Gọi hotline hay nhắn Zalo là có tài xế lái hộ đưa cả người và xe về tận nhà, giá cước báo trước rõ ràng và minh bạch.',
    author: 'Trần Thị Lan',
    location: 'Khách hàng, Rạch Giá',
  },
  {
    quote:
      'Thuê tài xế lái xe đi công tác An Giang rất tiện, rành đường miền Tây, lái cẩn thận, đúng giờ và nhiệt tình.',
    author: 'Lê Văn Đức',
    location: 'Khách hàng, An Giang',
  },
];

export const CustomerContactsAndReviews: React.FC<CustomerContactsAndReviewsProps> = ({
  onNotifyZaloOpen,
}) => {
  const dispatchZalo = buildZaloLinks(BRAND_CONTACTS.dispatchZalo);
  const driverZalo = buildZaloLinks(BRAND_CONTACTS.hotlineDriver);

  return (
    <div className="space-y-8">
      {/* Direct Contact Block (QR moved to Hero top section) */}
      <section id="lien-he" aria-labelledby="contact-heading" className="scroll-mt-20">
        <div className="rounded-2xl border border-[#8bc53f]/25 bg-[#111a10] p-4 sm:p-6">
          <h2 id="contact-heading" className="text-xl font-extrabold tracking-tight text-[#eef5ea] sm:text-2xl">
            Liên hệ trực tiếp Tổng đài Lái xe hộ 24/7
          </h2>
          <p className="mt-1 text-xs text-[#9cb496] sm:text-sm">
            Rạch Giá, An Giang / Kiên Giang · Hoạt động 07:00 – 00:00 · Lái xe hộ 24/7
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-[#070b06] p-4">
              <div className="text-xs font-semibold text-[#9cb496]">
                Lái xe hộ Ô tô / Xe máy &amp; Đi tỉnh (24/7)
              </div>
              <a
                href={`tel:${BRAND_CONTACTS.hotlineDriver}`}
                className="mt-1 inline-flex min-h-[44px] items-center gap-2 text-lg font-extrabold text-[#f2c94c] tabular-nums hover:underline"
              >
                <Phone className="h-4 w-4 shrink-0" />
                {BRAND_CONTACTS.hotlineDriverFormatted}
              </a>
              <div>
                <a
                  href={driverZalo.directChatUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onNotifyZaloOpen(driverZalo.formattedDigits)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-bold text-[#8bc53f] hover:underline tabular-nums"
                >
                  <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                  Zalo Lái xe hộ 24/7: {driverZalo.formattedDigits}
                </a>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#070b06] p-4">
              <div className="text-xs font-semibold text-[#9cb496]">
                Tổng đài điều phối (07:00 – 00:00)
              </div>
              <a
                href={`tel:${BRAND_CONTACTS.hotlineOrder}`}
                className="mt-1 inline-flex min-h-[44px] items-center gap-2 text-lg font-extrabold text-[#8bc53f] tabular-nums hover:underline"
              >
                <Phone className="h-4 w-4 shrink-0" />
                {BRAND_CONTACTS.hotlineOrderFormatted}
              </a>
              <div>
                <a
                  href={dispatchZalo.directChatUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onNotifyZaloOpen(dispatchZalo.formattedDigits)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-bold text-[#f2c94c] hover:underline tabular-nums"
                >
                  <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                  Zalo Tổng đài: {dispatchZalo.formattedDigits}
                </a>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-white/10 pt-3.5 text-xs text-[#cde0c8]">
            {BRAND_CONTACTS.tiktokHandle && (
              <>
                <a
                  href={BRAND_CONTACTS.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 font-bold text-[#eef5ea] hover:text-[#8bc53f] hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-[#8bc53f]" />
                  TikTok: {BRAND_CONTACTS.tiktokHandle}
                </a>
                <span aria-hidden="true" className="text-white/20">
                  ·
                </span>
              </>
            )}
            <span className="text-[#9cb496]">
              Đúng là chạy — Lái xe hộ an toàn Rạch Giá, An Giang &amp; Miền Tây
            </span>
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section aria-labelledby="reviews-heading" className="space-y-4">
        <div>
          <h2 id="reviews-heading" className="text-xl font-extrabold tracking-tight text-[#eef5ea] sm:text-2xl">
            Khách hàng tại Rạch Giá – An Giang tin dùng
          </h2>
          <p className="mt-1 text-xs text-[#9cb496] sm:text-sm">
            Phản hồi thực tế sau các chuyến lái xe hộ an toàn &amp; thuê tài xế riêng
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {CUSTOMER_REVIEWS.map((rev) => (
            <article
              key={rev.author}
              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111a10] p-4 sm:p-5"
            >
              <div>
                <div className="flex items-center gap-0.5 text-[#f2c94c]" aria-label="Đánh giá 5 sao">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  <Star className="h-3.5 w-3.5 fill-current" />
                  <Star className="h-3.5 w-3.5 fill-current" />
                  <Star className="h-3.5 w-3.5 fill-current" />
                  <Star className="h-3.5 w-3.5 fill-current" />
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#cde0c8] sm:text-sm">
                  &ldquo;{rev.quote}&rdquo;
                </p>
              </div>
              <div className="mt-3.5 border-t border-white/10 pt-3 text-xs">
                <div className="font-bold text-[#eef5ea]">{rev.author}</div>
                <div className="text-[#9cb496]">{rev.location}</div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
