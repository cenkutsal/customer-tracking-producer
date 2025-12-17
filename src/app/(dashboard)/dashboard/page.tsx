'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Search, LayoutGrid, LayoutList, Loader2, Users, MessageCircle, Mail, DollarSign } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CustomerTable } from '@/components/customer-table';
import { CustomerCard } from '@/components/customer-card';
import { AddCustomerDialog } from '@/components/add-customer-dialog';
import { EditCustomerDialog } from '@/components/edit-customer-dialog';
import { DeleteCustomerDialog } from '@/components/delete-customer-dialog';
import { DailyGoalTracker, refreshDailyGoal } from '@/components/daily-goal-tracker';
import { LeadFilters, FilterState } from '@/components/lead-filters';
import { toast } from 'sonner';

interface Customer {
  id: string;
  name: string;
  instagramUrl: string | null;
  dmSent: boolean;
  hasImessage: boolean;
  offerSent: boolean;
  firstDmDate: string | null;
  notes: string | null;
  createdAt: string;
}

export default function DashboardPage() {
  const { status } = useSession();
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  
  // Filter state - default to showing leads NOT DM'd yet
  const [filters, setFilters] = useState<FilterState>({
    dmSent: 'no',
    hasImessage: 'all',
    offerSent: 'all',
  });

  // Dialog states
  const [editCustomerId, setEditCustomerId] = useState<string | null>(null);
  const [deleteCustomer, setDeleteCustomer] = useState<{ id: string; name: string } | null>(null);

  const fetchCustomers = useCallback(async () => {
    try {
      const response = await fetch('/api/customers');
      if (response.ok) {
        const data = await response.json();
        setCustomers(data);
      }
    } catch {
      toast.error('Failed to fetch customers');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated') {
      fetchCustomers();
    }
  }, [status, router, fetchCustomers]);

  const handleToggleStatus = async (id: string, field: 'dmSent' | 'hasImessage' | 'offerSent', value: boolean) => {
    // Optimistically update UI
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, [field]: value } : c)));

    try {
      // If toggling dmSent ON, also set firstDmDate to today
      const updateData: Record<string, unknown> = { [field]: value };
      if (field === 'dmSent' && value) {
        const customer = customers.find((c) => c.id === id);
        if (customer && !customer.firstDmDate) {
          updateData.firstDmDate = new Date().toISOString();
        }
      }

      const response = await fetch(`/api/customers/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      });

      if (response.ok) {
        const updatedCustomer = await response.json();
        setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, ...updatedCustomer } : c)));
        toast.success('Status updated');

        // Refresh daily goal tracker if dmSent changed
        if (field === 'dmSent') {
          refreshDailyGoal();
        }
      } else {
        // Revert on error
        setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, [field]: !value } : c)));
        toast.error('Failed to update status');
      }
    } catch {
      // Revert on error
      setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, [field]: !value } : c)));
      toast.error('Failed to update status');
    }
  };

  // Stats (always from all customers, not filtered)
  const stats = useMemo(() => ({
    total: customers.length,
    dmSent: customers.filter((c) => c.dmSent).length,
    hasImessage: customers.filter((c) => c.hasImessage).length,
    offerSent: customers.filter((c) => c.offerSent).length,
  }), [customers]);

  // Apply search and filters
  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      // Search filter
      const matchesSearch =
        customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (customer.instagramUrl?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);
      
      if (!matchesSearch) return false;

      // DM Sent filter
      if (filters.dmSent === 'yes' && !customer.dmSent) return false;
      if (filters.dmSent === 'no' && customer.dmSent) return false;

      // iMessage filter
      if (filters.hasImessage === 'yes' && !customer.hasImessage) return false;
      if (filters.hasImessage === 'no' && customer.hasImessage) return false;

      // Offer Sent filter
      if (filters.offerSent === 'yes' && !customer.offerSent) return false;
      if (filters.offerSent === 'no' && customer.offerSent) return false;

      return true;
    });
  }, [customers, searchQuery, filters]);

  if (status === 'loading' || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      {/* Daily Goal Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <DailyGoalTracker />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="p-2 rounded-lg bg-primary/10">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-sm text-muted-foreground">Total Leads</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="p-2 rounded-lg bg-blue-500/10">
              <MessageCircle className="h-5 w-5 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.dmSent}</p>
              <p className="text-sm text-muted-foreground">DMs Sent</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="p-2 rounded-lg bg-green-500/10">
              <Mail className="h-5 w-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.hasImessage}</p>
              <p className="text-sm text-muted-foreground">Has iMessage</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="p-2 rounded-lg bg-amber-500/10">
              <DollarSign className="h-5 w-5 text-amber-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.offerSent}</p>
              <p className="text-sm text-muted-foreground">Offers Sent</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search leads..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex items-center border rounded-lg p-1">
            <Button
              variant={viewMode === 'table' ? 'secondary' : 'ghost'}
              size="icon"
              className="h-8 w-8"
              onClick={() => setViewMode('table')}
            >
              <LayoutList className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
              size="icon"
              className="h-8 w-8"
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
          </div>
          <AddCustomerDialog onCustomerAdded={fetchCustomers} />
        </div>
      </div>

      {/* Filters */}
      <LeadFilters filters={filters} onFiltersChange={setFilters} counts={stats} />

      {/* Filtered results count */}
      {(filters.dmSent !== 'all' || filters.hasImessage !== 'all' || filters.offerSent !== 'all') && (
        <p className="text-sm text-muted-foreground">
          Showing {filteredCustomers.length} of {stats.total} leads
        </p>
      )}

      {/* Customer List */}
      {viewMode === 'table' ? (
        <div className="hidden sm:block">
          <CustomerTable
            customers={filteredCustomers}
            onEdit={(id) => setEditCustomerId(id)}
            onDelete={(id) => {
              const customer = customers.find((c) => c.id === id);
              if (customer) setDeleteCustomer({ id, name: customer.name });
            }}
            onToggleStatus={handleToggleStatus}
          />
        </div>
      ) : null}

      {/* Grid View (always shown on mobile, optional on desktop) */}
      {viewMode === 'grid' || viewMode === 'table' ? (
        <div
          className={`grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-3 ${viewMode === 'table' ? 'sm:hidden' : ''}`}
        >
          {filteredCustomers.length === 0 ? (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              {stats.total === 0 ? (
                <p>No leads yet. Add your first lead to get started!</p>
              ) : (
                <p>No leads match your filters. Try adjusting the filters above.</p>
              )}
            </div>
          ) : (
            filteredCustomers.map((customer) => (
              <CustomerCard
                key={customer.id}
                customer={customer}
                onEdit={(id) => setEditCustomerId(id)}
                onDelete={(id) => {
                  const c = customers.find((cust) => cust.id === id);
                  if (c) setDeleteCustomer({ id, name: c.name });
                }}
                onToggleStatus={handleToggleStatus}
              />
            ))
          )}
        </div>
      ) : null}

      {/* Edit Dialog */}
      <EditCustomerDialog
        customerId={editCustomerId}
        open={!!editCustomerId}
        onOpenChange={(open) => !open && setEditCustomerId(null)}
        onCustomerUpdated={fetchCustomers}
      />

      {/* Delete Dialog */}
      <DeleteCustomerDialog
        customerId={deleteCustomer?.id ?? null}
        customerName={deleteCustomer?.name ?? ''}
        open={!!deleteCustomer}
        onOpenChange={(open) => !open && setDeleteCustomer(null)}
        onCustomerDeleted={fetchCustomers}
      />
    </div>
  );
}
