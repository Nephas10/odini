
import type {
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
} from "react"

// Shared styles for all listing form fields.
export function inputClass(hasError?: boolean) {
  return [
    "w-full rounded-xl border bg-white px-4 py-3.5",
    "text-sm text-gray-900 outline-none transition-all duration-200",
    "placeholder:text-gray-400",
    "hover:border-gray-300",
    "focus:border-[#7A1F2B] focus:ring-4 focus:ring-[#7A1F2B]/10",
    hasError
      ? "border-red-300 focus:border-red-500 focus:ring-red-100"
      : "border-gray-200",
  ].join(" ")
}

// Reusable field wrapper.
export function Field({
  label,
  htmlFor,
  hint,
  error,
  required,
  children,
}: {
  label: string
  htmlFor?: string
  hint?: string
  error?: string
  required?: boolean
  children: ReactNode
}) {
  return (
    <div className="min-w-0 space-y-2">
      <label
        htmlFor={htmlFor}
        className="block text-sm font-semibold text-gray-800"
      >
        {label}
        {required ? (
          <span className="ml-1 text-[#7A1F2B]">*</span>
        ) : (
          <span className="ml-1.5 text-xs font-normal text-gray-400">
            Optional
          </span>
        )}
      </label>

      {children}

      {error ? (
        <p className="flex items-center gap-1.5 text-xs font-medium text-red-600">
          <span aria-hidden="true">!</span>
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs leading-relaxed text-gray-500">{hint}</p>
      ) : null}
    </div>
  )
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  name: string
  label: string
  hint?: string
  errors?: Record<string, string>
}

// Text, number, time or date input.
export function Input({
  name,
  label,
  hint,
  errors,
  required,
  ...rest
}: InputProps) {
  const error = errors?.[name]

  return (
    <Field
      label={label}
      htmlFor={name}
      hint={hint}
      error={error}
      required={required}
    >
      <input
        id={name}
        name={name}
        className={inputClass(!!error)}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : undefined}
        required={required}
        {...rest}
      />
    </Field>
  )
}

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  name: string
  label: string
  hint?: string
  errors?: Record<string, string>
}

// Reusable multiline input.
export function TextArea({
  name,
  label,
  hint,
  errors,
  required,
  rows = 3,
  ...rest
}: TextAreaProps) {
  const error = errors?.[name]

  return (
    <Field
      label={label}
      htmlFor={name}
      hint={hint}
      error={error}
      required={required}
    >
      <textarea
        id={name}
        name={name}
        rows={rows}
        className={`${inputClass(!!error)} resize-y leading-relaxed`}
        aria-invalid={!!error}
        required={required}
        {...rest}
      />
    </Field>
  )
}

// Consistent section cards throughout the listing form.
export function Section({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm">
      <div className="border-b border-gray-100 px-5 py-5 sm:px-7">
        <h2 className="text-lg font-bold tracking-tight text-gray-900">
          {title}
        </h2>

        {description && (
          <p className="mt-1.5 text-sm leading-relaxed text-gray-500">
            {description}
          </p>
        )}
      </div>

      <div className="space-y-6 px-5 py-6 sm:px-7 sm:py-7">
        {children}
      </div>
    </section>
  )
}

// Selectable chips for amenities and days of the week.
export function CheckChips({
  name,
  options,
  defaultValues = [],
}: {
  name: string
  options: { value: string; label: string }[]
  defaultValues?: string[]
}) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {options.map((option) => (
        <label key={option.value} className="cursor-pointer">
          <input
            type="checkbox"
            name={name}
            value={option.value}
            defaultChecked={defaultValues.includes(option.value)}
            className="peer sr-only"
          />

          <span className="inline-flex items-center rounded-full border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 transition-all hover:border-[#7A1F2B]/50 hover:bg-[#F7EDEF]/50 peer-checked:border-[#7A1F2B] peer-checked:bg-[#7A1F2B] peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-[#7A1F2B]/15">
            {option.label}
          </span>
        </label>
      ))}
    </div>
  )
}
