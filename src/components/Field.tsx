interface Props {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  suffix?: string;
  hint?: string;
  error?: string;
}

export function Field({ id, label, value, onChange, suffix, hint, error }: Props) {
  return (
    <div className={`field ${error ? "has-error" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <div className="input-wrap">
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? `${id}-help` : undefined}
        />
        {suffix && <span className="suffix">{suffix}</span>}
      </div>
      {(error || hint) && (
        <small id={`${id}-help`} className={error ? "error" : "hint"}>
          {error ?? hint}
        </small>
      )}
    </div>
  );
}
