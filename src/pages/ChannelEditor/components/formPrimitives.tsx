import type { ReactNode } from 'react';
import { Icon } from '@ui5/webcomponents-react';
import './formPrimitives.css';

/* ─── Section subtitle (e.g. "Styling", "Block elements", "Content") ─── */
export function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="formSection">
      <h3 className="formSectionTitle">{title}</h3>
      <div className="formSectionBody">{children}</div>
    </div>
  );
}

/* ─── Field (label + input slot + optional helper / required) ─── */
interface FieldProps {
  label: string;
  optional?: boolean;
  required?: boolean;
  helper?: ReactNode;
  helperTooltip?: string;
  children: ReactNode;
  /** Constrain the field to a narrower width (label + input together). */
  size?: 'narrow' | 'full';
}

export function Field({ label, optional, required, helper, helperTooltip, children, size = 'full' }: FieldProps) {
  return (
    <div className={`formField formField--${size}`}>
      <label className="formFieldLabel">
        {label}
        {required && <span className="formFieldRequired">*</span>}
        {optional && <span className="formFieldOptional">(optional)</span>}
        {helperTooltip && (
          <span className="formFieldHelper" title={helperTooltip}>
            <Icon name="information" />
          </span>
        )}
      </label>
      {children}
      {helper && <div className="formFieldHelperText">{helper}</div>}
    </div>
  );
}

/* ─── Color swatch + select (e.g. "Brand Studio style set") ─── */
interface ColorOption {
  value: string;
  label: string;
  color: string;
}

interface ColorSelectProps {
  value: string;
  options: ColorOption[];
  onChange: (value: string) => void;
  placeholder?: string;
}

export function ColorSelect({ value, options, onChange, placeholder }: ColorSelectProps) {
  const selected = options.find((o) => o.value === value);
  return (
    <div className="colorSelect">
      <span className="colorSelectSwatch" style={{ background: selected?.color || '#e1e7ed' }} />
      <select
        className="colorSelectInput"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {!value && placeholder && <option value="" disabled>{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <Icon name="slim-arrow-down" className="colorSelectChevron" />
    </div>
  );
}

/* ─── Plain select (drop-down, no swatch) ─── */
interface PlainSelectProps {
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  placeholder?: string;
}

export function PlainSelect({ value, options, onChange, placeholder }: PlainSelectProps) {
  return (
    <div className="plainSelect">
      <select
        className="plainSelectInput"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {placeholder && <option value="" disabled>{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <Icon name="slim-arrow-down" className="plainSelectChevron" />
    </div>
  );
}

/* ─── Checkbox list (label + key for each row) ─── */
interface CheckboxListItem {
  key: string;
  label: string;
}

interface CheckboxListProps {
  items: CheckboxListItem[];
  values: Record<string, boolean>;
  onChange: (key: string, checked: boolean) => void;
}

export function CheckboxList({ items, values, onChange }: CheckboxListProps) {
  return (
    <div className="checkboxList">
      {items.map((item) => (
        <label key={item.key} className="checkboxListRow">
          <input
            type="checkbox"
            checked={!!values[item.key]}
            onChange={(e) => onChange(item.key, e.target.checked)}
          />
          <span>{item.label}</span>
        </label>
      ))}
    </div>
  );
}

/* ─── Plain text input (label-less, used inside Field) ─── */
interface TextInputProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  maxLength?: number;
}

export function TextInput({ value, onChange, placeholder, maxLength }: TextInputProps) {
  return (
    <input
      type="text"
      className="formTextInput"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      maxLength={maxLength}
    />
  );
}

/* ─── Plain textarea ─── */
interface TextAreaProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
}

export function TextAreaInput({ value, onChange, placeholder, rows = 3, maxLength }: TextAreaProps) {
  return (
    <textarea
      className="formTextArea"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      maxLength={maxLength}
    />
  );
}

/* ─── Save block for re-use button (consistent affordance) ─── */
export function SaveBlockButton({ onClick }: { onClick?: () => void }) {
  return (
    <button className="saveBlockBtn" type="button" onClick={onClick}>
      <Icon name="save" />
      Save block for re-use
    </button>
  );
}
