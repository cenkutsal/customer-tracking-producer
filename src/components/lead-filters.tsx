'use client';

import { MessageCircle, Mail, DollarSign, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type FilterValue = 'all' | 'yes' | 'no';

interface FilterState {
  dmSent: FilterValue;
  hasImessage: FilterValue;
  offerSent: FilterValue;
}

interface LeadFiltersProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  counts: {
    total: number;
    dmSent: number;
    hasImessage: number;
    offerSent: number;
  };
}

interface FilterButtonGroupProps {
  label: string;
  icon: React.ReactNode;
  value: FilterValue;
  onChange: (value: FilterValue) => void;
  yesCount: number;
  noCount: number;
  activeColor: string;
}

function FilterButtonGroup({
  label,
  icon,
  value,
  onChange,
  yesCount,
  noCount,
  activeColor,
}: FilterButtonGroupProps) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-1 text-sm text-muted-foreground mr-1">
        {icon}
        <span className="hidden sm:inline">{label}</span>
      </div>
      <div className="flex rounded-lg border bg-muted/30 p-0.5">
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            'h-7 px-2 text-xs rounded-md',
            value === 'all' && 'bg-background shadow-sm'
          )}
          onClick={() => onChange('all')}
        >
          All
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            'h-7 px-2 text-xs rounded-md',
            value === 'yes' && `${activeColor} text-white shadow-sm`
          )}
          onClick={() => onChange('yes')}
        >
          Yes ({yesCount})
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            'h-7 px-2 text-xs rounded-md',
            value === 'no' && 'bg-background shadow-sm border border-orange-500/50'
          )}
          onClick={() => onChange('no')}
        >
          No ({noCount})
        </Button>
      </div>
    </div>
  );
}

export function LeadFilters({ filters, onFiltersChange, counts }: LeadFiltersProps) {
  const updateFilter = (key: keyof FilterState, value: FilterValue) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const hasActiveFilters = filters.dmSent !== 'all' || filters.hasImessage !== 'all' || filters.offerSent !== 'all';

  const resetFilters = () => {
    onFiltersChange({ dmSent: 'all', hasImessage: 'all', offerSent: 'all' });
  };

  return (
    <div className="flex flex-col gap-3 p-3 rounded-lg border bg-card/50">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Filter className="h-4 w-4" />
          Filters
        </div>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={resetFilters}>
            Clear all
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-4">
        <FilterButtonGroup
          label="DM Sent"
          icon={<MessageCircle className="h-3.5 w-3.5" />}
          value={filters.dmSent}
          onChange={(v) => updateFilter('dmSent', v)}
          yesCount={counts.dmSent}
          noCount={counts.total - counts.dmSent}
          activeColor="bg-blue-500 hover:bg-blue-600"
        />

        <FilterButtonGroup
          label="iMessage"
          icon={<Mail className="h-3.5 w-3.5" />}
          value={filters.hasImessage}
          onChange={(v) => updateFilter('hasImessage', v)}
          yesCount={counts.hasImessage}
          noCount={counts.total - counts.hasImessage}
          activeColor="bg-green-500 hover:bg-green-600"
        />

        <FilterButtonGroup
          label="Offer Sent"
          icon={<DollarSign className="h-3.5 w-3.5" />}
          value={filters.offerSent}
          onChange={(v) => updateFilter('offerSent', v)}
          yesCount={counts.offerSent}
          noCount={counts.total - counts.offerSent}
          activeColor="bg-amber-500 hover:bg-amber-600"
        />
      </div>
    </div>
  );
}

export type { FilterState, FilterValue };

