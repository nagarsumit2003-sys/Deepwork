'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { Plus, ArrowLeft, Trash2, Edit2, CheckCircle2, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function ManageHabits() {
  const [mounted, setMounted] = useState(false);
  const { habits, updateHabit } = useAppStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const toggleActive = (id: string, currentActive: boolean) => {
    updateHabit(id, { isActive: !currentActive });
  };

  const archiveHabit = (id: string) => {
    if (confirm('Are you sure you want to archive this habit?')) {
      updateHabit(id, { isArchived: true, isActive: false });
    }
  };

  const activeHabits = habits.filter(h => !h.isArchived);

  return (
    <div className="p-4 space-y-6 pb-24">
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div className="flex items-center">
          <Link href="/settings" className="mr-3 text-gray-400 hover:text-gray-100 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-gray-100">Manage Habits</h1>
        </div>
        <Link 
          href="/settings/habits/new"
          className="p-2 bg-primary/20 text-primary rounded-full hover:bg-primary/30 transition-colors border border-primary/30"
        >
          <Plus className="w-5 h-5" />
        </Link>
      </div>

      <div className="space-y-3">
        {activeHabits.map(habit => (
          <div key={habit.id} className="bg-surface p-4 rounded-2xl border border-border shadow-sm flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded">
                  {habit.category}
                </span>
                {habit.isDefault && (
                  <span className="text-[10px] text-gray-500 font-medium">Default</span>
                )}
              </div>
              <h3 className={cn("font-semibold text-gray-100", !habit.isActive && "text-gray-500 line-through")}>
                {habit.title}
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                {habit.frequency} {habit.reminderTime && `• ${habit.reminderTime}`}
              </p>
            </div>
            
            <div className="flex items-center space-x-2">
              <button 
                onClick={() => toggleActive(habit.id, habit.isActive)}
                className={cn(
                  "p-2 rounded-lg transition-colors border",
                  habit.isActive ? "text-primary bg-primary/10 border-primary/30 hover:bg-primary/20" : "text-gray-500 bg-surface-hover border-border hover:bg-border"
                )}
                title={habit.isActive ? "Disable habit" : "Enable habit"}
              >
                {habit.isActive ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
              </button>
              
              {!habit.isDefault && (
                <button 
                  onClick={() => archiveHabit(habit.id)}
                  className="p-2 text-red-500 bg-red-950/30 border border-red-500/30 rounded-lg hover:bg-red-900/50 transition-colors"
                  title="Archive habit"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
