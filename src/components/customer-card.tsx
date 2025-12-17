"use client";

import { format } from "date-fns";
import { Instagram, MessageCircle, Mail, DollarSign, Calendar, MoreVertical, Pencil, Trash2, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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
}

export function CustomerCard({ customer, onEdit, onDelete }: CustomerCardProps) {
  return (
    <Card className="group hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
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
          <Badge variant={customer.dmSent ? "default" : "secondary"} className="gap-1">
            <MessageCircle className="h-3 w-3" />
            DM {customer.dmSent ? "Sent" : "Pending"}
          </Badge>
          <Badge variant={customer.hasImessage ? "default" : "secondary"} className="gap-1">
            <Mail className="h-3 w-3" />
            iMessage {customer.hasImessage ? "Yes" : "No"}
          </Badge>
          <Badge variant={customer.offerSent ? "default" : "secondary"} className="gap-1">
            <DollarSign className="h-3 w-3" />
            Offer {customer.offerSent ? "Sent" : "Pending"}
          </Badge>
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

