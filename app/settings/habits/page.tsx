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
      <div className="flex items-center justify-between border-b pb-4">
        <div className="flex items-center">
          <Link href="/settings" className="mr-3 text-gray-500 hover:text-gray-900">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">Manage Habits</h1>
        </div>
        <Link 
          href="/settings/habits/new"
          className="p-2 bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200"
        >
          <Plus className="w-5 h-5" />
        </Link>
      </div>

      <div className="space-y-3">
        {activeHabits.map(habit => (
          <div key={habit.id} className="bg-white p-4 rounded-2xl border shadow-sm flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                  {habit.category}
                </span>
                {habit.isDefault && (
                  <span className="text-[10px] text-gray-400 font-medium">Default</span>
                )}
              </div>
              <h3 className={cn("font-semibold text-gray-900", !habit.isActive && "text-gray-400 line-through")}>
                {habit.title}
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {habit.frequency} {habit.reminderTime && `• ${habit.reminderTime}`}
              </p>
            </div>
            
            <div className="flex items-center space-x-2">
              <button 
                onClick={() => toggleActive(habit.id, habit.isActive)}
                className={cn(
                  "p-2 rounded-lg transition-colors",
                  habit.isActive ? "text-emerald-600 bg-emerald-50 hover:bg-emerald-100" : "text-gray-400 bg-gray-50 hover:bg-gray-100"
                )}
                title={habit.isActive ? "Disable habit" : "Enable habit"}
              >
                {habit.isActive ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
              </button>
              
              {!habit.isDefault && (
                <button 
                  onClick={() => archiveHabit(habit.id)}
                  className="p-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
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
