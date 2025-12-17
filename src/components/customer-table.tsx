"use client";

import { format } from "date-fns";
import { Instagram, MoreVertical, Pencil, Trash2, ExternalLink, Check, X, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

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

interface CustomerTableProps {
  customers: Customer[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string, field: "dmSent" | "hasImessage" | "offerSent", value: boolean) => void;
  selectedIds?: Set<string>;
  onSelectOne?: (id: string, selected: boolean) => void;
  onSelectAll?: (selected: boolean) => void;
  allSelected?: boolean;
}

function StatusBadge({ active, label, disabled, locked }: { active: boolean; label: string; disabled?: boolean; locked?: boolean }) {
  return (
    <Badge 
      variant={active ? "default" : "outline"} 
      className={cn(
        "gap-1 transition-opacity",
        disabled ? "cursor-not-allowed opacity-80" : "cursor-pointer hover:opacity-80"
      )}
    >
      {active ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
      {label}
      {locked && <Lock className="h-2.5 w-2.5" />}
    </Badge>
  );
}

export function CustomerTable({ 
  customers, 
  onEdit, 
  onDelete, 
  onToggleStatus,
  selectedIds = new Set(),
  onSelectOne,
  onSelectAll,
  allSelected = false,
}: CustomerTableProps) {
  const someSelected = selectedIds.size > 0 && !allSelected;

  if (customers.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>No leads yet. Add your first lead to get started!</p>
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[40px]">
              <Checkbox
                checked={allSelected}
                indeterminate={someSelected}
                onCheckedChange={(checked) => onSelectAll?.(checked)}
                aria-label="Select all"
              />
            </TableHead>
            <TableHead>Name</TableHead>
            <TableHead className="hidden md:table-cell">Instagram</TableHead>
            <TableHead>DM Sent</TableHead>
            <TableHead>iMessage</TableHead>
            <TableHead>Offer</TableHead>
            <TableHead className="hidden lg:table-cell">First DM</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {customers.map((customer) => (
            <TableRow 
              key={customer.id}
              className={cn(selectedIds.has(customer.id) && "bg-muted/50")}
            >
              <TableCell>
                <Checkbox
                  checked={selectedIds.has(customer.id)}
                  onCheckedChange={(checked) => onSelectOne?.(customer.id, checked)}
                  aria-label={`Select ${customer.name}`}
                />
              </TableCell>
              <TableCell className="font-medium">{customer.name}</TableCell>
              <TableCell className="hidden md:table-cell">
                {customer.instagramUrl ? (
                  <a
                    href={customer.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-primary flex items-center gap-1 max-w-[150px]"
                  >
                    <Instagram className="h-4 w-4 flex-shrink-0" />
                    <span className="truncate">
                      {customer.instagramUrl.replace(/https?:\/\/(www\.)?instagram\.com\/?/, "@")}
                    </span>
                    <ExternalLink className="h-3 w-3 flex-shrink-0" />
                  </a>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell>
                <button 
                  onClick={() => !customer.firstDmDate && onToggleStatus(customer.id, "dmSent", !customer.dmSent)}
                  disabled={!!customer.firstDmDate}
                  className={customer.firstDmDate ? "cursor-not-allowed" : ""}
                >
                  <StatusBadge 
                    active={customer.dmSent || !!customer.firstDmDate} 
                    label="DM" 
                    disabled={!!customer.firstDmDate}
                    locked={!!customer.firstDmDate}
                  />
                </button>
              </TableCell>
              <TableCell>
                <button onClick={() => onToggleStatus(customer.id, "hasImessage", !customer.hasImessage)}>
                  <StatusBadge active={customer.hasImessage} label="iMsg" />
                </button>
              </TableCell>
              <TableCell>
                <button onClick={() => onToggleStatus(customer.id, "offerSent", !customer.offerSent)}>
                  <StatusBadge active={customer.offerSent} label="Offer" />
                </button>
              </TableCell>
              <TableCell className="hidden lg:table-cell text-muted-foreground">
                {customer.firstDmDate
                  ? format(new Date(customer.firstDmDate), "MMM d, yyyy")
                  : "—"}
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onEdit(customer.id)}>
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => onDelete(customer.id)}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
