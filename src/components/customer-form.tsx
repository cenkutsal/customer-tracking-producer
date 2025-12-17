'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { CalendarIcon, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';

export interface CustomerFormData {
  name: string;
  instagramUrl: string;
  dmSent: boolean;
  hasImessage: boolean;
  offerSent: boolean;
  firstDmDate: Date | undefined;
  notes: string;
}

interface CustomerFormProps {
  initialData?: CustomerFormData;
  onSubmit: (data: CustomerFormData) => Promise<void>;
  submitLabel?: string;
}

const defaultData: CustomerFormData = {
  name: '',
  instagramUrl: '',
  dmSent: false,
  hasImessage: false,
  offerSent: false,
  firstDmDate: undefined,
  notes: '',
};

export function CustomerForm({ initialData, onSubmit, submitLabel = 'Save' }: CustomerFormProps) {
  const [formData, setFormData] = useState<CustomerFormData>(initialData || defaultData);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await onSubmit(formData);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="name">Customer Name *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Artist name or handle"
          required
          disabled={isLoading}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="instagram">Instagram URL</Label>
        <Input
          id="instagram"
          value={formData.instagramUrl}
          onChange={(e) => setFormData({ ...formData, instagramUrl: e.target.value })}
          placeholder="https://instagram.com/username"
          disabled={isLoading}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="flex items-center justify-between p-3 rounded-lg border bg-card">
          <Label htmlFor="dmSent" className="cursor-pointer">
            DM Sent
          </Label>
          <Switch
            id="dmSent"
            checked={formData.dmSent}
            onCheckedChange={(checked) => {
              // Auto-set firstDmDate to today when toggling DM Sent ON
              const updates: Partial<CustomerFormData> = { dmSent: checked };
              if (checked && !formData.firstDmDate) {
                updates.firstDmDate = new Date();
              }
              setFormData({ ...formData, ...updates });
            }}
            disabled={isLoading}
          />
        </div>

        <div className="flex items-center justify-between p-3 rounded-lg border bg-card">
          <Label htmlFor="hasImessage" className="cursor-pointer">
            Has iMessage
          </Label>
          <Switch
            id="hasImessage"
            checked={formData.hasImessage}
            onCheckedChange={(checked) => setFormData({ ...formData, hasImessage: checked })}
            disabled={isLoading}
          />
        </div>

        <div className="flex items-center justify-between p-3 rounded-lg border bg-card">
          <Label htmlFor="offerSent" className="cursor-pointer">
            Offer Sent
          </Label>
          <Switch
            id="offerSent"
            checked={formData.offerSent}
            onCheckedChange={(checked) => setFormData({ ...formData, offerSent: checked })}
            disabled={isLoading}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>First DM Date</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                'w-full justify-start text-left font-normal',
                !formData.firstDmDate && 'text-muted-foreground'
              )}
              disabled={isLoading}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {formData.firstDmDate ? format(formData.firstDmDate, 'PPP') : 'Select a date'}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={formData.firstDmDate}
              onSelect={(date) => setFormData({ ...formData, firstDmDate: date })}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="Any additional notes about this customer..."
          className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
          disabled={isLoading}
        />
      </div>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {submitLabel}
      </Button>
    </form>
  );
}
