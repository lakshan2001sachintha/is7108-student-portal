const base =
  'block w-full rounded-xl border-0 bg-white px-3.5 text-sm text-slate-900 ring-1 ring-inset placeholder:text-slate-400 transition focus:ring-2 focus:ring-inset disabled:bg-slate-50 disabled:text-slate-500'

const ring = (error) =>
  error ? 'ring-rose-300 focus:ring-rose-500' : 'ring-slate-200 focus:ring-indigo-500'

export function Field({ label, error, hint, required, htmlFor, children, className = '' }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-slate-700">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      )}
    </div>
  )
}

export function Input({ error, icon: Icon, className = '', ...props }) {
  return (
    <div className="relative">
      {Icon && (
        <Icon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
      )}
      <input
        className={`${base} ${ring(error)} h-10.5 ${Icon ? 'pl-10' : ''} ${className}`}
        aria-invalid={Boolean(error)}
        {...props}
      />
    </div>
  )
}

export function Select({ error, options = [], placeholder, className = '', ...props }) {
  return (
    <select className={`${base} ${ring(error)} h-10.5 pr-8 ${className}`} aria-invalid={Boolean(error)} {...props}>
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((option) => {
        const value = typeof option === 'object' ? option.value : option
        const label = typeof option === 'object' ? option.label : option
        return (
          <option key={value} value={value}>
            {label}
          </option>
        )
      })}
    </select>
  )
}

export function Textarea({ error, className = '', ...props }) {
  return (
    <textarea
      className={`${base} ${ring(error)} py-2.5 ${className}`}
      aria-invalid={Boolean(error)}
      {...props}
    />
  )
}
