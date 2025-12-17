"use client";

import { format } from "date-fns";
import { Instagram, MessageCircle, Mail, DollarSign, Calendar, MoreVertical, Pencil, Trash2, ExternalLink, Lock } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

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

interface CustomerCardProps {
  customer: Customer;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleStatus?: (id: string, field: "dmSent" | "hasImessage" | "offerSent", value: boolean) => void;
  selected?: boolean;
  onSelect?: (selected: boolean) => void;
}

interface ToggleBadgeProps {
  active: boolean;
  onClick?: () => void;
  icon: React.ReactNode;
  labelActive: string;
  labelInactive: string;
  activeClassName?: string;
  disabled?: boolean;
  locked?: boolean;
}

function ToggleBadge({ active, onClick, icon, labelActive, labelInactive, activeClassName, disabled, locked }: ToggleBadgeProps) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        if (!disabled) onClick?.();
      }}
      disabled={disabled}
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all duration-200",
        "border select-none",
        disabled
          ? "cursor-not-allowed opacity-80"
          : "cursor-pointer hover:scale-105 active:scale-95",
        active
          ? cn("bg-primary text-primary-foreground border-primary shadow-sm", activeClassName)
          : "bg-secondary text-secondary-foreground border-secondary/50",
        !disabled && !active && "hover:bg-secondary/80"
      )}
    >
      {icon}
      {active ? labelActive : labelInactive}
      {locked && <Lock className="h-2.5 w-2.5 ml-0.5" />}
    </button>
  );
}

export function CustomerCard({ customer, onEdit, onDelete, onToggleStatus, selected, onSelect }: CustomerCardProps) {
  return (
    <Card className={cn(
      "group hover:shadow-md transition-shadow relative",
      selected && "ring-2 ring-primary bg-muted/30"
    )}>
      {/* Checkbox overlay */}
      <div className="absolute top-3 left-3 z-10">
        <Checkbox
          checked={selected}
          onCheckedChange={(checked) => onSelect?.(checked)}
          aria-label={`Select ${customer.name}`}
          className="bg-background"
        />
      </div>
      
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2 pl-10">
        <div className="space-y-1">
          <h3 className="font-semibold leading-none">{customer.name}</h3>
          {customer.instagramUrl && (
            <a
              href={customer.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-muted-foreground hover:text-primary flex items-center gap-1"
            >
              <Instagram className="h-3 w-3" />
              <span className="truncate max-w-[180px]">
                {customer.instagramUrl.replace(/https?:\/\/(www\.)?instagram\.com\/?/, "@")}
              </span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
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
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <ToggleBadge
            active={customer.dmSent || !!customer.firstDmDate}
            onClick={() => !customer.firstDmDate && onToggleStatus?.(customer.id, "dmSent", !customer.dmSent)}
            icon={<MessageCircle className="h-3 w-3" />}
            labelActive="DM Sent"
            labelInactive="DM Pending"
            activeClassName="bg-blue-500 border-blue-500"
            disabled={!!customer.firstDmDate}
            locked={!!customer.firstDmDate}
          />
          <ToggleBadge
            active={customer.hasImessage}
            onClick={() => onToggleStatus?.(customer.id, "hasImessage", !customer.hasImessage)}
            icon={<Mail className="h-3 w-3" />}
            labelActive="iMessage Yes"
            labelInactive="iMessage No"
            activeClassName="bg-green-500 border-green-500"
          />
          <ToggleBadge
            active={customer.offerSent}
            onClick={() => onToggleStatus?.(customer.id, "offerSent", !customer.offerSent)}
            icon={<DollarSign className="h-3 w-3" />}
            labelActive="Offer Sent"
            labelInactive="Offer Pending"
            activeClassName="bg-amber-500 border-amber-500"
          />
        </div>
        {customer.firstDmDate && (
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Calendar className="h-3.5 w-3.5" />
            First DM: {format(new Date(customer.firstDmDate), "MMM d, yyyy")}
          </div>
        )}
        {customer.notes && (
          <p className="text-sm text-muted-foreground line-clamp-2">{customer.notes}</p>
        )}
      </CardContent>
    </Card>
  );
}
