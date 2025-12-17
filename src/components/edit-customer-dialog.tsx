"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CustomerForm, CustomerFormData } from "@/components/customer-form";
import { toast } from "sonner";

interface EditCustomerDialogProps {
  customerId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCustomerUpdated: () => void;
}

export function EditCustomerDialog({
  customerId,
  open,
  onOpenChange,
  onCustomerUpdated,
}: EditCustomerDialogProps) {
  const [customerData, setCustomerData] = useState<CustomerFormData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (customerId && open) {
      setIsLoading(true);
      fetch(`/api/customers/${customerId}`)
        .then((res) => res.json())
        .then((data) => {
          setCustomerData({
            name: data.name,
            instagramUrl: data.instagramUrl || "",
            dmSent: data.dmSent,
            hasImessage: data.hasImessage,
            offerSent: data.offerSent,
            firstDmDate: data.firstDmDate ? new Date(data.firstDmDate) : undefined,
            notes: data.notes || "",
          });
        })
        .catch(() => {
          toast.error("Failed to load customer data");
          onOpenChange(false);
        })
        .finally(() => setIsLoading(false));
    } else {
      setCustomerData(null);
    }
  }, [customerId, open, onOpenChange]);

  const handleSubmit = async (data: CustomerFormData) => {
    if (!customerId) return;

    try {
      const response = await fetch(`/api/customers/${customerId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          firstDmDate: data.firstDmDate?.toISOString(),
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to update customer");
      }

      toast.success("Customer updated successfully!");
      onOpenChange(false);
      onCustomerUpdated();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Customer</DialogTitle>
          <DialogDescription>
            Update customer information and tracking status.
          </DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : customerData ? (
          <CustomerForm
            initialData={customerData}
            onSubmit={handleSubmit}
            submitLabel="Update Customer"
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

