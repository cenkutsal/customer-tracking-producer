"use client";

import { useState, useEffect, useCallback } from "react";
import { Target, Pencil, Check, X, Trophy, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { triggerBigCelebration } from "./celebration";
import { toast } from "sonner";

interface DailyGoalTrackerProps {
  onGoalReached?: () => void;
}

export function DailyGoalTracker({ onGoalReached }: DailyGoalTrackerProps) {
  const [dailyGoal, setDailyGoal] = useState(15);
  const [todayCount, setTodayCount] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [hasReachedGoal, setHasReachedGoal] = useState(false);
  const [hasCelebrated, setHasCelebrated] = useState(false);

  const fetchSettings = useCallback(async () => {
    try {
      const response = await fetch("/api/user/settings");
      if (response.ok) {
        const data = await response.json();
        setDailyGoal(data.dailyDmGoal);
        setTodayCount(data.todayDmCount);
        
        // Check if goal was already reached before this session
        if (data.todayDmCount >= data.dailyDmGoal) {
          setHasReachedGoal(true);
          setHasCelebrated(true); // Don't celebrate on load if already reached
        }
      }
    } catch (error) {
      console.error("Failed to fetch settings:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  // Check for goal completion when count changes
  useEffect(() => {
    if (todayCount >= dailyGoal && !hasCelebrated && !isLoading) {
      setHasReachedGoal(true);
      setHasCelebrated(true);
      triggerBigCelebration();
      toast.success("Congratulations! You've reached your daily goal!", {
        duration: 5000,
        icon: "🎉",
      });
      onGoalReached?.();
    }
  }, [todayCount, dailyGoal, hasCelebrated, isLoading, onGoalReached]);

  const handleSaveGoal = async () => {
    const newGoal = parseInt(editValue);
    if (isNaN(newGoal) || newGoal < 1) {
      toast.error("Please enter a valid number");
      return;
    }

    try {
      const response = await fetch("/api/user/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dailyDmGoal: newGoal }),
      });

      if (response.ok) {
        setDailyGoal(newGoal);
        setIsEditing(false);
        toast.success("Daily goal updated!");
        
        // Reset celebration if new goal is higher than current count
        if (newGoal > todayCount) {
          setHasReachedGoal(false);
          setHasCelebrated(false);
        }
      }
    } catch (error) {
      console.error("Failed to update goal:", error);
      toast.error("Failed to update goal");
    }
  };

  const progress = Math.min((todayCount / dailyGoal) * 100, 100);
  const remaining = Math.max(dailyGoal - todayCount, 0);

  // Expose refresh function for external updates
  useEffect(() => {
    const handleRefresh = () => fetchSettings();
    window.addEventListener("refreshDailyGoal", handleRefresh);
    return () => window.removeEventListener("refreshDailyGoal", handleRefresh);
  }, [fetchSettings]);

  if (isLoading) {
    return (
      <Card className="animate-pulse">
        <CardContent className="p-4">
          <div className="h-20 bg-muted rounded" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn(
      "overflow-hidden transition-all duration-500",
      hasReachedGoal && "ring-2 ring-green-500 shadow-lg shadow-green-500/20"
    )}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {hasReachedGoal ? (
              <Trophy className="h-5 w-5 text-amber-500" />
            ) : (
              <Target className="h-5 w-5 text-primary" />
            )}
            <span className="font-semibold text-sm">Daily DM Goal</span>
          </div>
          
          {isEditing ? (
            <div className="flex items-center gap-1">
              <Input
                type="number"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                className="w-16 h-7 text-sm"
                min={1}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSaveGoal();
                  if (e.key === "Escape") setIsEditing(false);
                }}
              />
              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={handleSaveGoal}>
                <Check className="h-3.5 w-3.5 text-green-500" />
              </Button>
              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setIsEditing(false)}>
                <X className="h-3.5 w-3.5 text-destructive" />
              </Button>
            </div>
          ) : (
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7"
              onClick={() => {
                setEditValue(dailyGoal.toString());
                setIsEditing(true);
              }}
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>

        {/* Progress bar */}
        <div className="relative h-3 bg-secondary rounded-full overflow-hidden mb-2">
          <div
            className={cn(
              "absolute inset-y-0 left-0 rounded-full transition-all duration-500",
              hasReachedGoal
                ? "bg-gradient-to-r from-green-500 to-emerald-400"
                : "bg-gradient-to-r from-blue-500 to-primary"
            )}
            style={{ width: `${progress}%` }}
          />
          {hasReachedGoal && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-1.5">
            <span className={cn(
              "font-bold text-lg",
              hasReachedGoal ? "text-green-500" : "text-foreground"
            )}>
              {todayCount}
            </span>
            <span className="text-muted-foreground">/ {dailyGoal}</span>
          </div>
          
          {hasReachedGoal ? (
            <div className="flex items-center gap-1 text-green-500">
              <Sparkles className="h-4 w-4" />
              <span className="font-medium">Goal reached!</span>
            </div>
          ) : (
            <span className="text-muted-foreground">
              {remaining} more to go
            </span>
          )}
        </div>
      </CardContent>
      
      <style jsx>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-shimmer {
          animation: shimmer 2s infinite;
        }
      `}</style>
    </Card>
  );
}

// Helper to trigger refresh from other components
export function refreshDailyGoal() {
  window.dispatchEvent(new Event("refreshDailyGoal"));
}

