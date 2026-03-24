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
    
    // Check if all active habits are completed
    const completedCount = newHabitsCompleted.filter(h => h.completed).length;
    if (activeHabits.length > 0 && completedCount === activeHabits.length && !dailyLog.habitsBonusClaimed) {
      useAppStore.getState().addXp(today, 100);
      updateDailyLog(today, { habitsBonusClaimed: true });
    }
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
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-100">Habits</h1>
          <p className="text-sm text-gray-400">You completed {completedCount} of {activeHabits.length} habits today.</p>
        </div>
        <Link href="/settings/habits" className="p-2 bg-surface-hover rounded-full text-gray-400 hover:bg-border">
          <Settings2 className="w-5 h-5" />
        </Link>
      </div>

      {/* Progress Bar */}
      <div className="bg-surface p-4 rounded-2xl border border-border shadow-sm">
        <div className="flex justify-between items-end mb-2">
          <span className="text-sm font-bold text-gray-300">Daily Completion</span>
          <span className="text-2xl font-black text-primary">{completionPercentage}%</span>
        </div>
        <div className="h-3 bg-surface-hover rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary rounded-full transition-all duration-500 ease-out shadow-[0_0_10px_rgba(232,98,26,0.5)]"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
        {completionPercentage === 100 && (
          <p className="text-sm text-primary font-medium mt-3 text-center animate-pulse">
            🎉 All habits completed! +100 XP Bonus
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
                "bg-surface p-4 rounded-2xl border shadow-sm transition-all",
                isCompleted ? "border-primary/30 bg-primary-light" : "border-border hover:border-primary/20"
              )}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 pr-4" onClick={() => toggleHabit(habit.id)}>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-primary bg-primary-light px-2 py-0.5 rounded border border-primary/20">
                      {habit.category}
                    </span>
                    {habit.isDefault && (
                      <span className="text-[10px] text-gray-500 flex items-center" title="Blueprint Default">
                        <Info className="w-3 h-3 mr-0.5" /> Default
                      </span>
                    )}
                  </div>
                  <h3 className={cn(
                    "font-semibold text-lg leading-tight",
                    isCompleted ? "text-gray-500 line-through" : "text-gray-100"
                  )}>
                    {habit.title}
                  </h3>
                  {habit.reminderTime && (
                    <p className="text-xs text-gray-500 mt-1">⏰ {habit.reminderTime}</p>
                  )}
                </div>
                
                <button 
                  onClick={() => toggleHabit(habit.id)}
                  className={cn(
                    "flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-colors",
                    isCompleted ? "bg-primary text-white shadow-[0_0_10px_rgba(232,98,26,0.4)]" : "bg-surface-hover text-gray-500 hover:bg-primary-light hover:text-primary"
                  )}
                >
                  {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                </button>
              </div>
              
              {/* Optional Note and History Toggle */}
              <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
                <input
                  type="text"
                  placeholder="Add an optional note..."
                  value={completion?.note || ''}
                  onChange={(e) => updateHabitNote(habit.id, e.target.value)}
                  className="flex-1 text-sm bg-transparent border-none focus:ring-0 p-0 text-gray-300 placeholder-gray-600"
                  maxLength={200}
                />
                <button 
                  onClick={() => setExpandedHabitId(isExpanded ? null : habit.id)}
                  className={cn(
                    "ml-2 px-3 py-1.5 rounded-lg transition-colors flex-shrink-0 text-xs font-bold flex items-center space-x-1",
                    isExpanded ? "bg-primary-light text-primary border border-primary/30" : "text-gray-400 bg-surface-hover hover:text-gray-200 border border-transparent"
                  )}
                  title="View Details"
                >
                  <Info className="w-3.5 h-3.5" />
                  <span>WHY?</span>
                </button>
              </div>

              {/* Expandable Details (Why & History) */}
              {isExpanded && (
                <div className="mt-4 pt-4 border-t border-border animate-in fade-in slide-in-from-top-2 space-y-4">
                  {/* Science / Why Section */}
                  <div className="bg-surface-hover p-3 rounded-xl border border-border">
                    <h4 className="text-xs font-bold text-primary uppercase tracking-wider mb-1 flex items-center">
                      <Info className="w-3 h-3 mr-1" /> The Science
                    </h4>
                    <p className="text-sm text-gray-300 leading-relaxed">
                      {habit.description || "Building this habit strengthens neural pathways associated with discipline and focus, increasing your baseline dopamine over time."}
                    </p>
                  </div>

                  {/* History Calendar View */}
                  <div>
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
                              isToday ? "text-primary font-bold" : "text-gray-500"
                            )}>
                              {format(d, 'd')}
                            </span>
                            <div className={cn(
                              "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors",
                              isDone 
                                ? "bg-primary-light text-primary ring-1 ring-primary/30" 
                                : "bg-surface-hover text-gray-600"
                            )}>
                              {isDone ? '✓' : '—'}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Custom Habit Button */}
      <Link href="/settings/habits/new" className="flex items-center justify-center w-full py-4 border-2 border-dashed border-border rounded-2xl text-gray-400 hover:bg-surface-hover hover:text-primary hover:border-primary/50 transition-colors">
        <Plus className="w-5 h-5 mr-2" />
        <span className="font-medium">Add Custom Habit</span>
      </Link>
    </div>
  );
}
