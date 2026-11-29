import { forwardRef, InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/* ── Input ── */
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className, id, ...props }, ref) => (
    <div className="w-full group">
      {label && (
        <label
          htmlFor={id}
          className="block font-mono text-[11px] tracking-[0.18em] uppercase text-neutral-700 dark:text-neutral-300 mb-2 font-medium"
        >
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={id}
        className={cn(
          'w-full bg-white/90 dark:bg-neutral-950/80 border border-neutral-200 dark:border-neutral-700 rounded-xl px-4 py-3 font-jost text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 outline-none transition-all duration-300',
          'focus:border-neutral-900 dark:focus:border-gold focus:bg-white dark:focus:bg-neutral-950 focus:ring-1 focus:ring-neutral-900/10 dark:focus:ring-gold/20',
          error && 'border-red-500/70 focus:border-red-500',
          className
        )}
        {...props}
      />
      {error && (
        <p className="mt-1.5 font-jost text-xs text-red-500 font-medium">{error}</p>
      )}
    </div>
  )
);
Input.displayName = 'Input';

/* ── Textarea ── */
interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, className, id, ...props }, ref) => (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="block font-mono text-[11px] tracking-[0.18em] uppercase text-neutral-700 dark:text-neutral-300 mb-2 font-medium"
        >
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={id}
        rows={4}
        className={cn(
          'w-full bg-white/90 dark:bg-neutral-950/80 border border-neutral-200 dark:border-neutral-700 rounded-xl px-4 py-3 font-jost text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 outline-none transition-all duration-300 resize-none',
          'focus:border-neutral-900 dark:focus:border-gold focus:bg-white dark:focus:bg-neutral-950 focus:ring-1 focus:ring-neutral-900/10 dark:focus:ring-gold/20',
          error && 'border-red-500/70 focus:border-red-500',
          className
        )}
        {...props}
      />
      {error && (
        <p className="mt-1.5 font-jost text-xs text-red-500 font-medium">{error}</p>
      )}
    </div>
  )
);
Textarea.displayName = 'Textarea';

/* ── Select ── */
interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, className, id, options, ...props }, ref) => (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="block font-mono text-[11px] tracking-[0.18em] uppercase text-neutral-700 dark:text-neutral-300 mb-2 font-medium"
        >
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={id}
        className={cn(
          'w-full bg-white/90 dark:bg-neutral-950/80 border border-neutral-200 dark:border-neutral-700 rounded-xl px-4 py-3 font-jost text-sm text-neutral-900 dark:text-white outline-none transition-all duration-300 cursor-pointer',
          'focus:border-neutral-900 dark:focus:border-gold focus:bg-white dark:focus:bg-neutral-950',
          error && 'border-red-500/70',
          className
        )}
        {...props}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white">
            {o.label}
          </option>
        ))}
      </select>
      {error && (
        <p className="mt-1.5 font-jost text-xs text-red-500 font-medium">{error}</p>
      )}
    </div>
  )
);
Select.displayName = 'Select';
