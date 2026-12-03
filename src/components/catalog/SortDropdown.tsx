import { ArrowUpDown } from 'lucide-react';
import { SORT_OPTIONS, type SortOption } from '../../lib/query';
import { SelectField } from '../ui/SelectField';

interface SortDropdownProps {
  value: SortOption;
  onChange: (value: SortOption) => void;
  className?: string;
}

export function SortDropdown({ value, onChange, className }: SortDropdownProps) {
  return (
    <SelectField
      label="Sort by"
      icon={<ArrowUpDown aria-hidden="true" className="size-3.5" />}
      value={value}
      options={SORT_OPTIONS}
      onChange={(v) => onChange(v as SortOption)}
      className={className}
    />
  );
}
