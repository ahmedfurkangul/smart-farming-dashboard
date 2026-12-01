import React, { useEffect, useState } from 'react';
import { Calculator, Download } from 'lucide-react';
import { Locale } from '../i18n';
import { RegionConfig } from '../services/openData';

interface ProfitSimulatorProps {
  locale: Locale;
  region: RegionConfig;
  defaultAreaHa: number;
}

export const ProfitSimulator: React.FC<ProfitSimulatorProps> = ({
  locale,
  region,
  defaultAreaHa,
}) => {
  const isTr = locale === 'tr';

  const [areaDa, setAreaDa] = useState(Math.max(50, Math.round(defaultAreaHa * 10)));
  const [fuelCostDa, setFuelCostDa] = useState(420);
  const [fertilizerCostDa, setFertilizerCostDa] = useState(680);
  const [irrigationCostDa, setIrrigationCostDa] = useState(310);
  const [seedSprayCostDa, setSeedSprayCostDa] = useState(540);
  const [yieldKgDa, setYieldKgDa] = useState(
    Math.round(region.tuikYieldKgPerHa / 10)
  );
  const [priceTlKg, setPriceTlKg] = useState(region.tmoPriceTlPerKg);

  useEffect(() => {
    setYieldKgDa(Math.round(region.tuikYieldKgPerHa / 10));
    setPriceTlKg(region.tmoPriceTlPerKg);
  }, [region.id, region.tuikYieldKgPerHa, region.tmoPriceTlPerKg]);

  const costPerDa =
    fuelCostDa + fertilizerCostDa + irrigationCostDa + seedSprayCostDa;
  const revenuePerDa = yieldKgDa * priceTlKg;
  const profitPerDa = revenuePerDa - costPerDa;
  const totalCost = costPerDa * areaDa;
  const totalRevenue = revenuePerDa * areaDa;
  const totalProfit = profitPerDa * areaDa;
  const roiPct = totalCost > 0 ? (totalProfit / totalCost) * 100 : 0;
  const breakEvenKgDa = priceTlKg > 0 ? costPerDa / priceTlKg : 0;

  const fmtTl = (v: number) =>
    `${Math.round(v).toLocaleString(isTr ? 'tr-TR' : 'en-US')} ₺`;

  const handleExportCsv = () => {
    const rows = [
      ['Kalem / Metric', 'Değer / Value'],
      ['Havza / Basin', `${region.name[locale]} (${region.crop[locale]})`],
      ['Alan (dekar)', String(areaDa)],
      ['Mazot (TL/da)', String(fuelCostDa)],
      ['Gübre (TL/da)', String(fertilizerCostDa)],
      ['Sulama Enerjisi (TL/da)', String(irrigationCostDa)],
      ['Tohum & İlaç (TL/da)', String(seedSprayCostDa)],
      ['Toplam Maliyet (TL/da)', String(costPerDa)],
      ['Beklenen Verim (kg/da)', String(yieldKgDa)],
      ['Satış Fiyatı (TL/kg)', String(priceTlKg)],
      ['Toplam Maliyet (TL)', String(Math.round(totalCost))],
      ['Tahmini Brüt Gelir (TL)', String(Math.round(totalRevenue))],
      ['Tahmini Net Kâr (TL)', String(Math.round(totalProfit))],
      ['ROI (%)', roiPct.toFixed(1)],
      ['Başabaş Verim (kg/da)', breakEvenKgDa.toFixed(1)],
    ];
    const csv =
      '\uFEFF' + rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `karlilik-simulasyonu-${region.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="glass-card rounded-[20px] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-1.5 text-[13px] font-medium text-[#f1f0f0]">
            <Calculator className="h-4 w-4 text-[#e6fdb0]" />
            {isTr
              ? 'Parsel Maliyet & Kârlılık Simülatörü (TL / Dekar)'
              : 'Parcel Cost & Profitability Simulator (TRY / Decare)'}
          </h2>
          <p className="text-[10.5px] text-[#f1f0f0]/50">
            {region.name[locale]} · {region.crop[locale]} ({region.tuikYear}{' '}
            {isTr ? 'verim & TMO referansı' : 'yield & TMO price ref'})
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="glass-pill flex items-center gap-1.5 rounded-full px-3 py-1 text-[10.5px] text-[#e6fdb0] transition-colors hover:bg-[#e6fdb0] hover:text-[#182014]"
        >
          <Download className="h-3 w-3" />
          {isTr ? 'Excel (CSV) İndir' : 'Export Excel (CSV)'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.25fr_1fr]">
        {/* Interactive Cost & Yield Inputs */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {[
            {
              label: isTr ? 'Parsel Alanı (da)' : 'Parcel Area (da)',
              val: areaDa,
              set: setAreaDa,
              min: 10,
              max: 5000,
              step: 10,
            },
            {
              label: isTr ? 'Beklenen Verim (kg/da)' : 'Expected Yield (kg/da)',
              val: yieldKgDa,
              set: setYieldKgDa,
              min: 100,
              max: 1600,
              step: 10,
            },
            {
              label: isTr ? 'Satış Fiyatı (₺/kg)' : 'Sale Price (₺/kg)',
              val: priceTlKg,
              set: setPriceTlKg,
              min: 4,
              max: 45,
              step: 0.2,
            },
            {
              label: isTr ? 'Mazot (₺/da)' : 'Fuel (₺/da)',
              val: fuelCostDa,
              set: setFuelCostDa,
              min: 100,
              max: 1500,
              step: 20,
            },
            {
              label: isTr ? 'Gübre (₺/da)' : 'Fertilizer (₺/da)',
              val: fertilizerCostDa,
              set: setFertilizerCostDa,
              min: 100,
              max: 2000,
              step: 20,
            },
            {
              label: isTr ? 'Sulama + İlaç/Tohum (₺/da)' : 'Water + Seed/Spray',
              val: irrigationCostDa + seedSprayCostDa,
              set: (v: number) => {
                setIrrigationCostDa(Math.round(v * 0.36));
                setSeedSprayCostDa(Math.round(v * 0.64));
              },
              min: 200,
              max: 2500,
              step: 25,
            },
          ].map((ctrl) => (
            <label
              key={ctrl.label}
              className="flex flex-col gap-1 rounded-xl border border-white/10 bg-black/25 px-3 py-2"
            >
              <span className="text-[10px] text-[#f1f0f0]/55">
                {ctrl.label}
              </span>
              <input
                type="number"
                value={ctrl.val}
                min={ctrl.min}
                max={ctrl.max}
                step={ctrl.step}
                onChange={(e) => ctrl.set(Number(e.target.value) || 0)}
                className="w-full bg-transparent text-[14px] font-medium text-[#f1f0f0] tabular-nums focus:outline-none"
              />
            </label>
          ))}
        </div>

        {/* Live P&L Summary */}
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-white/10 bg-white/4 p-3">
            <div className="text-[10px] text-[#f1f0f0]/50">
              {isTr ? 'Toplam Maliyet' : 'Total Cost'}
            </div>
            <div className="mt-0.5 text-[16px] font-light text-[#f1f0f0] tabular-nums">
              {fmtTl(totalCost)}
            </div>
            <div className="text-[9.5px] text-[#f1f0f0]/40 tabular-nums">
              {fmtTl(costPerDa)} / da
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/4 p-3">
            <div className="text-[10px] text-[#f1f0f0]/50">
              {isTr ? 'Tahmini Brüt Gelir' : 'Est. Gross Revenue'}
            </div>
            <div className="mt-0.5 text-[16px] font-light text-[#f1f0f0] tabular-nums">
              {fmtTl(totalRevenue)}
            </div>
            <div className="text-[9.5px] text-[#f1f0f0]/40 tabular-nums">
              {fmtTl(revenuePerDa)} / da
            </div>
          </div>

          <div className="col-span-2 flex items-center justify-between rounded-xl border border-[#e6fdb0]/35 bg-[#e6fdb0]/10 px-3.5 py-2.5">
            <div>
              <div className="text-[10px] text-[#e6fdb0]/80">
                {isTr ? 'Tahmini Net Kâr' : 'Estimated Net Profit'}
              </div>
              <div
                className={`text-[20px] font-medium tabular-nums ${
                  totalProfit >= 0 ? 'text-[#e6fdb0]' : 'text-[#f4a598]'
                }`}
              >
                {fmtTl(totalProfit)}
              </div>
            </div>
            <div className="text-right tabular-nums">
              <div className="text-[12px] font-semibold text-[#e6fdb0]">
                ROI {roiPct >= 0 ? '+' : ''}
                {roiPct.toFixed(1)}%
              </div>
              <div className="text-[9.5px] text-[#f1f0f0]/55">
                {isTr ? 'Başabaş' : 'Break-even'}: {breakEvenKgDa.toFixed(0)}{' '}
                kg/da
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
