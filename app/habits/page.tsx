'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { format, subDays } from 'date-fns';
import { CheckCircle2, Circle, Plus, Settings2, Info, CalendarDays } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function Habits() {
  const [mounted, setMounted] = useState(false);
  const [expandedHabitId, setExpandedHabitId] = useState<string | null>(null);
  const { habits, getDailyLog, updateDailyLog, dailyLogs } = useAppStore();
  
  const today = format(new Date(), 'yyyy-MM-dd');
  const dailyLog = getDailyLog(today);
  
  const activeHabits = habits.filter(h => h.isActive && !h.isArchived);
  const completedCount = dailyLog.habitsCompleted.filter(h => h.completed).length;
  const completionPercentage = activeHabits.length > 0 ? Math.round((completedCount / activeHabits.length) * 100) : 0;

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const toggleHabit = (habitId: string) => {
    const existing = dailyLog.habitsCompleted.find(h => h.habitId === habitId);
    const completed = existing ? !existing.completed : true;
    
    const newHabitsCompleted = existing 
      ? dailyLog.habitsCompleted.map(h => h.habitId === habitId ? { ...h, completed } : h)
      : [...dailyLog.habitsCompleted, { habitId, completed, note: '' }];
      
    updateDailyLog(today, { habitsCompleted: newHabitsCompleted });
  };

  const updateHabitNote = (habitId: string, note: string) => {
    const existing = dailyLog.habitsCompleted.find(h => h.habitId === habitId);
    const newHabitsCompleted = existing 
      ? dailyLog.habitsCompleted.map(h => h.habitId === habitId ? { ...h, note } : h)
      : [...dailyLog.habitsCompleted, { habitId, completed: false, note }];
      
    updateDailyLog(today, { habitsCompleted: newHabitsCompleted });
  };

  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Habits</h1>
          <p className="text-sm text-gray-500">You completed {completedCount} of {activeHabits.length} habits today.</p>
        </div>
        <Link href="/settings/habits" className="p-2 bg-gray-100 rounded-full text-gray-600 hover:bg-gray-200">
          <Settings2 className="w-5 h-5" />
        </Link>
      </div>

      {/* Progress Bar */}
      <div className="bg-white p-4 rounded-2xl border shadow-sm">
        <div className="flex justify-between items-end mb-2">
          <span className="text-sm font-bold text-gray-700">Daily Completion</span>
          <span className="text-2xl font-black text-blue-600">{completionPercentage}%</span>
        </div>
        <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-blue-600 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
        {completionPercentage === 100 && (
          <p className="text-sm text-emerald-600 font-medium mt-3 text-center animate-pulse">
            ðŸŽ‰ All habits completed! +100 XP Bonus
          </p>
        )}
      </div>

      {/* Habit List */}
      <div className="space-y-3">
        {activeHabits.map(habit => {
          const completion = dailyLog.habitsCompleted.find(h => h.habitId === habit.id);
          const isCompleted = completion?.completed || false;
          const isExpanded = expandedHabitId === habit.id;
          
          return (
            <div 
              key={habit.id}
              className={cn(
                "bg-white p-4 rounded-2xl border shadow-sm transition-all",
                isCompleted ? "border-emerald-200 bg-emerald-50/30" : "hover:border-blue-200"
              )}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 pr-4" onClick={() => toggleHabit(habit.id)}>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                      {habit.category}
                    </span>
                    {habit.isDefault && (
                      <span className="text-[10px] text-gray-400 flex items-center" title="Blueprint Default">
                        <Info className="w-3 h-3 mr-0.5" /> Default
                      </span>
                    )}
                  </div>
                  <h3 className={cn(
                    "font-semibold text-lg leading-tight",
                    isCompleted ? "text-gray-500 line-through" : "text-gray-900"
                  )}>
                    {habit.title}
                  </h3>
                  {habit.reminderTime && (
                    <p className="text-xs text-gray-500 mt-1">â° {habit.reminderTime}</p>
                  )}
                </div>
                
                <button 
                  onClick={() => toggleHabit(habit.id)}
                  className={cn(
                    "flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-colors",
                    isCompleted ? "bg-emerald-500 text-white" : "bg-gray-100 text-gray-400 hover:bg-blue-100 hover:text-blue-600"
                  )}
                >
                  {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                </button>
              </div>
              
              {/* Optional Note and History Toggle */}
              <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                <input
                  type="text"
                  placeholder="Add an optional note..."
                  value={completion?.note || ''}
                  onChange={(e) => updateHabitNote(habit.id, e.target.value)}
                  className="flex-1 text-sm bg-transparent border-none focus:ring-0 p-0 text-gray-600 placeholder-gray-400"
                  maxLength={200}
                />
                <button 
                  onClick={() => setExpandedHabitId(isExpanded ? null : habit.id)}
                  className={cn(
                    "ml-2 p-1.5 rounded-full transition-colors flex-shrink-0",
                    isExpanded ? "bg-blue-100 text-blue-600" : "text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                  )}
                  title="View History"
                >
                  <CalendarDays className="w-4 h-4" />
                </button>
              </div>

              {/* History Calendar View */}
              {isExpanded && (
                <div className="mt-3 pt-3 border-t border-gray-100 animate-in fade-in slide-in-from-top-2">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Last 14 Days</h4>
                  <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide">
                    {Array.from({ length: 14 }).map((_, i) => {
                      const d = subDays(new Date(), 13 - i);
                      const dateStr = format(d, 'yyyy-MM-dd');
                      const log = dailyLogs[dateStr];
                      const pastCompletion = log?.habitsCompleted.find(h => h.habitId === habit.id);
                      const isDone = pastCompletion?.completed || false;
                      const isToday = dateStr === today;
                      
                      return (
                        <div key={dateStr} className="flex flex-col items-center flex-shrink-0 w-8">
                          <span className={cn(
                            "text-[10px] mb-1 font-medium",
                            isToday ? "text-blue-600 font-bold" : "text-gray-400"
                          )}>
                            {format(d, 'd')}
                          </span>
                          <div className={cn(
                            "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors",
                            isDone 
                              ? "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200" 
                              : "bg-gray-100 text-gray-400"
                          )}>
                            {isDone ? '✓' : '—'}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Custom Habit Button */}
      <Link href="/settings/habits/new" className="flex items-center justify-center w-full py-4 border-2 border-dashed border-gray-300 rounded-2xl text-gray-500 hover:bg-gray-50 hover:text-blue-600 hover:border-blue-300 transition-colors">
        <Plus className="w-5 h-5 mr-2" />
        <span className="font-medium">Add Custom Habit</span>
      </Link>
    </div>
  );
}
