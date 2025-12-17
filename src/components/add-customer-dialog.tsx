"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CustomerForm, CustomerFormData } from "@/components/customer-form";
import { toast } from "sonner";
import { triggerSmallCelebration } from "./celebration";
import { refreshDailyGoal } from "./daily-goal-tracker";

interface AddCustomerDialogProps {
  onCustomerAdded: () => void;
}

export function AddCustomerDialog({ onCustomerAdded }: AddCustomerDialogProps) {
  const [open, setOpen] = useState(false);

  const handleSubmit = async (data: CustomerFormData) => {
    try {
      const response = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          firstDmDate: data.firstDmDate?.toISOString(),
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create customer");
      }

      toast.success("New lead added! Keep going! 🚀");
      setOpen(false);
      
      // Celebrate new lead
      triggerSmallCelebration();
      
      // Refresh daily goal tracker
      refreshDailyGoal();
      
      onCustomerAdded();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-green-500 hover:bg-green-600 text-white shadow-md">
          <Plus className="mr-2 h-4 w-4" />
          Add New Lead
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Lead</DialogTitle>
          <DialogDescription>
            Add a new potential lead to track in your beat-selling pipeline.
          </DialogDescription>
        </DialogHeader>
        <CustomerForm onSubmit={handleSubmit} submitLabel="Add Lead" />
      </DialogContent>
    </Dialog>
  );
}

