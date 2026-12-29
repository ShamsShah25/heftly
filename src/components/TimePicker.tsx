"use client";
export const TIMES = [15, 30, 60, 120, 180];
export const timeLabel = (m: number) => (m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : m === 60 ? "1 hour" : `${m / 60} hours`);

export function TimePicker({ value, onChange, legend, name }: { value: number; onChange: (m: number) => void; legend: string; name: string }) {
  return (
    <fieldset>
      <legend className="mb-2 font-display text-xl font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {TIMES.map((m) => (
          <label key={m} className="flex min-h-11 cursor-pointer items-center rounded-md border border-soft bg-card px-3.5 font-semibold has-checked:border-[#10243e] has-checked:bg-sun has-checked:text-[#10243e] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-link">
            <input type="radio" name={name} className="sr-only" checked={value === m} onChange={() => onChange(m)} />
            {timeLabel(m)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
