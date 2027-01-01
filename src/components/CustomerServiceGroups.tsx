import React from 'react';
import { ArrowRight, Car, Clock, Navigation, ShieldCheck } from 'lucide-react';
import { CustomerServiceGroupId } from '../types/shiper';
import { CUSTOMER_SERVICE_GROUPS } from '../utils/pricing';

interface CustomerServiceGroupsProps {
  selectedGroupId: CustomerServiceGroupId;
  onSelectGroup: (groupId: CustomerServiceGroupId) => void;
}

const SERVICE_ICONS: Record<CustomerServiceGroupId, React.ElementType> = {
  drunk_driver_247: ShieldCheck,
  safe_drive_home: Car,
  hourly_daily_driver: Clock,
  port_airport_province: Navigation,
};

const GROUP_ORDER: CustomerServiceGroupId[] = [
  'drunk_driver_247',
  'safe_drive_home',
  'hourly_daily_driver',
  'port_airport_province',
];

export const CustomerServiceGroups: React.FC<CustomerServiceGroupsProps> = ({
  selectedGroupId,
  onSelectGroup,
}) => {
  return (
    <section id="dich-vu" aria-labelledby="services-heading" className="relative scroll-mt-20 space-y-3">
      <span id="services" className="sr-only scroll-mt-20" aria-hidden="true" />
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 id="services-heading" className="text-xl font-extrabold tracking-tight text-[#eef5ea] sm:text-2xl">
          Gói dịch vụ Lái xe hộ 24/7
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {GROUP_ORDER.map((groupId) => {
          const item = CUSTOMER_SERVICE_GROUPS[groupId];
          const Icon = SERVICE_ICONS[groupId];
          const active = selectedGroupId === groupId;

          return (
            <button
              key={groupId}
              type="button"
              onClick={() => onSelectGroup(groupId)}
              aria-pressed={active}
              className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                active
                  ? 'border-[#8bc53f] bg-[#172416]'
                  : 'border-white/10 bg-[#111a10] hover:border-[#8bc53f]/50'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#f2c94c]">
                    {item.indexLabel}
                  </span>
                  <Icon className={`h-4 w-4 ${active ? 'text-[#8bc53f]' : 'text-[#9cb496]'}`} />
                </div>

                <h3 className="mt-2 text-sm font-extrabold text-[#eef5ea]">
                  {item.title}
                </h3>

                <p className="mt-1 text-xs font-semibold text-[#8bc53f]">
                  {item.availabilityLabel}
                </p>

                <p className="mt-1.5 text-xs leading-relaxed text-[#9cb496]">
                  {item.description}
                </p>
              </div>

              <div className="mt-3 inline-flex items-center gap-1.5 border-t border-white/10 pt-2.5 text-xs font-bold text-[#f2c94c]">
                {active ? 'Đang chọn' : 'Chọn gói'}
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
