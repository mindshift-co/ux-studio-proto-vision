import { SegmentedButton, SegmentedButtonItem } from '@ui5/webcomponents-react';
import type { TimeRange } from '@/types/analytics';

const options: { value: TimeRange; label: string }[] = [
  { value: '7d', label: '7 Days' },
  { value: '30d', label: '30 Days' },
  { value: '90d', label: '90 Days' },
  { value: '12m', label: '12 Months' },
];

interface Props {
  value: TimeRange;
  onChange: (range: TimeRange) => void;
}

export default function TimeRangeSelector({ value, onChange }: Props) {
  return (
    <SegmentedButton
      onSelectionChange={(e) => {
        const idx = (e as unknown as { detail: { selectedItems: HTMLElement[] } }).detail.selectedItems[0]?.dataset.idx;
        if (idx != null) onChange(options[Number(idx)].value);
      }}
    >
      {options.map((opt, i) => (
        <SegmentedButtonItem
          key={opt.value}
          data-idx={i}
          selected={value === opt.value}
        >
          {opt.label}
        </SegmentedButtonItem>
      ))}
    </SegmentedButton>
  );
}
