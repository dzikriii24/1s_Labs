import { useState } from 'react';
import { Ruler } from 'lucide-react';
import type { SizeChart } from '../types/catalog';

interface SizeChartCardProps {
  sizeChart?: SizeChart | null;
  selectedSize?: string;
}

function convertMeasurement(val: string, toUnit: 'cm' | 'in', sourceUnit: string): string {
  if (toUnit === sourceUnit.toLowerCase()) return val;
  if (sourceUnit.toLowerCase() === 'cm' && toUnit === 'in') {
    return val.replace(/\d+(\.\d+)?/g, (num) => {
      const inches = parseFloat(num) / 2.54;
      return inches.toFixed(1).replace(/\.0$/, '');
    });
  }
  return val;
}

export function SizeChartCard({ sizeChart, selectedSize }: SizeChartCardProps) {
  const [unit, setUnit] = useState<'cm' | 'in'>('cm');

  if (!sizeChart || !sizeChart.columns.length || !sizeChart.rows.length) {
    return null;
  }

  const sizeKey = sizeChart.columns[0];

  return (
    <section
      aria-label="Size Chart"
      className="mt-6 overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAEAEA] bg-[#F8F8F8] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2">
          <Ruler className="h-4 w-4 text-[#525252]" />
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
              Size Chart
            </h2>
            <p className="text-[11px] text-[#737373]">{sizeChart.name}</p>
          </div>
        </div>

        <div
          role="group"
          aria-label="Measurement unit"
          className="inline-flex rounded-lg border border-[#EAEAEA] bg-white p-0.5 text-[11px] font-medium"
        >
          <button
            type="button"
            onClick={() => setUnit('cm')}
            className={`rounded-md px-2.5 py-1 transition-colors ${
              unit === 'cm' ? 'bg-[#171717] text-white' : 'text-[#737373] hover:text-[#171717]'
            }`}
          >
            CM
          </button>
          <button
            type="button"
            onClick={() => setUnit('in')}
            className={`rounded-md px-2.5 py-1 transition-colors ${
              unit === 'in' ? 'bg-[#171717] text-white' : 'text-[#737373] hover:text-[#171717]'
            }`}
          >
            IN
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#EAEAEA] bg-white text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
              {sizeChart.columns.map((col, idx) => (
                <th key={col} className="whitespace-nowrap px-4 py-2.5 sm:px-5">
                  {col}
                  {idx > 0 ? ` (${unit})` : ''}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAEAEA]">
            {sizeChart.rows.map((row, rowIdx) => {
              const rowSize = String(row[sizeKey] ?? '');
              const isHighlighted =
                Boolean(selectedSize) && rowSize.toUpperCase() === selectedSize!.toUpperCase();

              return (
                <tr
                  key={`${rowSize}-${rowIdx}`}
                  className={isHighlighted ? 'bg-[#F8F8F8]' : 'bg-white hover:bg-[#FAFAFA]'}
                >
                  {sizeChart.columns.map((col, colIdx) => {
                    const raw = String(row[col] ?? '—');
                    const display = colIdx === 0 ? raw : convertMeasurement(raw, unit, sizeChart.unit);
                    return (
                      <td
                        key={col}
                        className={`whitespace-nowrap px-4 py-2.5 sm:px-5 ${
                          colIdx === 0
                            ? `font-semibold ${isHighlighted ? 'text-[#171717]' : 'text-[#171717]'}`
                            : isHighlighted
                              ? 'font-medium text-[#171717]'
                              : 'text-[#525252]'
                        }`}
                      >
                        {display}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {sizeChart.notes && (
        <p className="border-t border-[#EAEAEA] bg-[#F8F8F8] px-4 py-2.5 text-[11px] leading-relaxed text-[#737373] sm:px-5">
          {sizeChart.notes}
        </p>
      )}
    </section>
  );
}
