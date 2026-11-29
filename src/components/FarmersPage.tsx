import React, { useState } from 'react';
import { CheckCircle2, MapPin, Phone, Tractor } from 'lucide-react';
import { MOCK_FARMERS, MockFarmer } from '../data/subPagesData';
import { Locale } from '../i18n';

interface FarmersPageProps {
  locale: Locale;
  searchQuery: string;
}

export const FarmersPage: React.FC<FarmersPageProps> = ({
  locale,
  searchQuery,
}) => {
  const isTr = locale === 'tr';
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'field' | 'online' | 'break'
  >('all');

  const filtered = MOCK_FARMERS.filter((f) => {
    if (statusFilter !== 'all' && f.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        f.name.toLowerCase().includes(q) ||
        f.role.tr.toLowerCase().includes(q) ||
        f.role.en.toLowerCase().includes(q) ||
        f.equipment.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const statusMeta = (s: MockFarmer['status']) => {
    if (s === 'field')
      return {
        label: isTr ? 'Sahada' : 'In Field',
        dot: 'bg-[#e6fdb0]',
        cls: 'border-[#c0d199]/35 bg-[#c0d199]/15 text-[#e6fdb0]',
      };
    if (s === 'online')
      return {
        label: isTr ? 'Çevrimiçi' : 'Online',
        dot: 'bg-[#8cc8e8]',
        cls: 'border-[#8cc8e8]/35 bg-[#8cc8e8]/15 text-[#bfe3f7]',
      };
    return {
      label: isTr ? 'Molada' : 'On Break',
      dot: 'bg-[#e5b668]',
      cls: 'border-[#e5b668]/35 bg-[#e5b668]/15 text-[#ebd096]',
    };
  };

  return (
    <div className="relative z-20 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pt-1 pb-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-light tracking-[-0.02em] text-[#f1f0f0]">
            {isTr ? 'Saha Ekibi & Operatörler' : 'Field Team & Operators'}
          </h1>
          <p className="text-[11.5px] text-[#f1f0f0]/55">
            {isTr
              ? `${MOCK_FARMERS.length} personel · 3 aktif saha görevi · 2 merkez çevrimiçi`
              : `${MOCK_FARMERS.length} personnel · 3 active in field · 2 online in ops`}
          </p>
        </div>

        <div className="glass-pill flex items-center gap-1 rounded-full p-1 text-[11px]">
          {(
            [
              ['all', isTr ? 'Tümü' : 'All'],
              ['field', isTr ? 'Sahada' : 'In Field'],
              ['online', isTr ? 'Çevrimiçi' : 'Online'],
              ['break', isTr ? 'Molada' : 'Break'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              className={`rounded-full px-3 py-1 transition-all ${
                statusFilter === key
                  ? 'bg-[#e6fdb0] font-semibold text-[#182014]'
                  : 'text-[#f1f0f0]/70 hover:text-[#f1f0f0]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((member) => {
          const st = statusMeta(member.status);
          return (
            <article
              key={member.id}
              className="glass-card flex flex-col justify-between gap-3 rounded-[20px] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e6fdb0]/35 bg-gradient-to-br from-[#4d5d48] to-[#232b24] text-[12px] font-semibold text-[#e6fdb0]">
                    {member.initials}
                  </div>
                  <div>
                    <h2 className="text-[13.5px] font-medium text-[#f1f0f0]">
                      {member.name}
                    </h2>
                    <div className="text-[11px] text-[#f1f0f0]/55">
                      {member.role[locale]}
                    </div>
                  </div>
                </div>

                <span
                  className={`flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${st.cls}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                  {st.label}
                </span>
              </div>

              <div className="space-y-1.5 text-[11px] text-[#f1f0f0]/75">
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[#c0d199]" />
                  <span>{member.assignedField[locale]}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Tractor className="h-3.5 w-3.5 text-[#e5b668]" />
                  <span>{member.equipment}</span>
                </div>
                <div className="flex items-center gap-2 text-[#f1f0f0]/55 tabular-nums">
                  <Phone className="h-3.5 w-3.5" />
                  <span>{member.phone}</span>
                </div>
              </div>

              <div className="border-t border-white/10 pt-2.5">
                <div className="mb-1 flex items-center justify-between text-[10.5px] tabular-nums">
                  <span className="flex items-center gap-1 text-[#f1f0f0]/60">
                    <CheckCircle2 className="h-3 w-3 text-[#e6fdb0]" />
                    {isTr ? 'Vardiya Görevleri' : 'Shift Tasks'}:{' '}
                    {member.tasksDone}/{member.tasksTotal}
                  </span>
                  <span className="font-medium text-[#e6fdb0]">
                    %{member.shiftProgress}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#abbb83] to-[#e6fdb0]"
                    style={{ width: `${member.shiftProgress}%` }}
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
