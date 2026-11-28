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
          className="block font-mono text-[11px] tracking-[0.18em] uppercase text-charcoal/80 mb-2 font-medium"
        >
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={id}
        className={cn(
          'w-full bg-white/80 border border-softBorder rounded-xl px-4 py-3 font-jost text-sm text-charcoal placeholder:text-warmMuted/60 outline-none transition-all duration-300',
          'focus:border-charcoal focus:bg-white focus:ring-1 focus:ring-charcoal/10',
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
          className="block font-mono text-[11px] tracking-[0.18em] uppercase text-charcoal/80 mb-2 font-medium"
        >
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={id}
        rows={4}
        className={cn(
          'w-full bg-white/80 border border-softBorder rounded-xl px-4 py-3 font-jost text-sm text-charcoal placeholder:text-warmMuted/60 outline-none transition-all duration-300 resize-none',
          'focus:border-charcoal focus:bg-white focus:ring-1 focus:ring-charcoal/10',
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
          className="block font-mono text-[11px] tracking-[0.18em] uppercase text-charcoal/80 mb-2 font-medium"
        >
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={id}
        className={cn(
          'w-full bg-white/80 border border-softBorder rounded-xl px-4 py-3 font-jost text-sm text-charcoal outline-none transition-all duration-300 cursor-pointer',
          'focus:border-charcoal focus:bg-white',
          error && 'border-red-500/70',
          className
        )}
        {...props}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-white text-charcoal">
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