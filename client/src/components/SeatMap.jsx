import { formatCurrency } from '../lib/format.js';

const ROW_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

export default function SeatMap({
  rows = 10,
  cols = 12,
  vipRows = [],
  bookedSeats = [],
  selectedSeats = [],
  basePrice = 12,
  vipPrice = 18,
  onToggleSeat,
  readOnly = false,
}) {
  const vipSet = new Set(vipRows);
  const bookedSet = new Set(bookedSeats);
  const selectedSet = new Set(selectedSeats);
  const splitAfterCol = Math.floor(cols / 2);

  return (
    <div className="w-full">
      {/* Curved Cinema Screen */}
      <div className="mx-auto mb-8 max-w-xl text-center">
        <div className="h-3 w-full rounded-t-[100%] bg-gradient-to-r from-red-600/20 via-white/80 to-red-600/20 shadow-[0_12px_30px_rgba(255,255,255,0.22)]" />
        <p className="mt-2 text-[11px] font-bold uppercase tracking-[0.4em] text-zinc-400">
          Screen This Way
        </p>
      </div>

      {/* Seat Grid */}
      <div className="overflow-x-auto pb-3">
        <div className="mx-auto flex w-max flex-col gap-2 px-2">
          {Array.from({ length: Math.min(rows, 10) }).map((_, rIdx) => {
            const rowLetter = ROW_LETTERS[rIdx];
            const isVipRow = vipSet.has(rowLetter);
            const rowPrice = isVipRow ? vipPrice : basePrice;

            return (
              <div key={rowLetter} className="flex items-center gap-2 sm:gap-3">
                <span
                  className={`w-5 text-center text-xs font-bold ${
                    isVipRow ? 'text-amber-400' : 'text-zinc-500'
                  }`}
                >
                  {rowLetter}
                </span>

                <div className="flex items-center gap-1.5 sm:gap-2">
                  {Array.from({ length: cols }).map((__, cIdx) => {
                    const colNum = cIdx + 1;
                    const label = `${rowLetter}${colNum}`;
                    const isBooked = bookedSet.has(label);
                    const isSelected = selectedSet.has(label);

                    let seatClass =
                      'bg-zinc-800/90 border-zinc-600/70 text-zinc-200 hover:border-white hover:bg-zinc-700';
                    if (isBooked) {
                      seatClass =
                        'bg-zinc-900/50 border-zinc-800 text-zinc-700 cursor-not-allowed';
                    } else if (isSelected) {
                      seatClass =
                        'bg-red-600 border-red-400 text-white shadow-md shadow-red-600/40 scale-105';
                    } else if (isVipRow) {
                      seatClass =
                        'bg-amber-500/15 border-amber-400/70 text-amber-300 hover:bg-amber-500/30';
                    }

                    return (
                      <div key={label} className="flex items-center">
                        <button
                          type="button"
                          disabled={readOnly || isBooked}
                          onClick={() => !readOnly && !isBooked && onToggleSeat?.(label)}
                          title={`${label} • ${isVipRow ? 'VIP' : 'Standard'} (${formatCurrency(
                            rowPrice
                          )})${isBooked ? ' • Booked' : ''}`}
                          className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-t-lg rounded-b-sm border text-[10px] font-bold transition-all ${
                            readOnly ? 'cursor-default' : 'cursor-pointer'
                          } ${seatClass}`}
                        >
                          {isBooked ? '×' : colNum}
                        </button>
                        {colNum === splitAfterCol && <div className="w-4 sm:w-7" />}
                      </div>
                    );
                  })}
                </div>

                <span
                  className={`w-5 text-center text-xs font-bold ${
                    isVipRow ? 'text-amber-400' : 'text-zinc-500'
                  }`}
                >
                  {rowLetter}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-4 sm:gap-6 border-t border-white/10 pt-4 text-xs text-zinc-300">
        <div className="flex items-center gap-2">
          <span className="h-4 w-4 rounded-t border border-zinc-600 bg-zinc-800" />
          <span>Available ({formatCurrency(basePrice)})</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-4 w-4 rounded-t border border-amber-400/70 bg-amber-500/20" />
          <span className="text-amber-300">VIP ({formatCurrency(vipPrice)})</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-4 w-4 rounded-t border border-red-400 bg-red-600" />
          <span>Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-4 w-4 rounded-t border border-zinc-800 bg-zinc-900/50" />
          <span className="text-zinc-500">Booked</span>
        </div>
      </div>
    </div>
  );
}

