'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { format, differenceInDays, subDays, isSameDay } from 'date-fns';
import { Trophy, Flame, Target, CalendarDays, Plus, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function Journey() {
  const [mounted, setMounted] = useState(false);
  const { userProfile, dailyLogs, evidenceWall, addEvidence, addXp } = useAppStore();
  
  const [newEvidenceTitle, setNewEvidenceTitle] = useState('');
  const [newEvidenceCategory, setNewEvidenceCategory] = useState('Personal');
  const [isAddingEvidence, setIsAddingEvidence] = useState(false);

  const daysInJourney = differenceInDays(new Date(), new Date(userProfile.journeyStartDate)) + 1;
  const phase = daysInJourney <= 30 ? 1 : daysInJourney <= 60 ? 2 : 3;

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleAddEvidence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvidenceTitle.trim()) return;
    
    const today = format(new Date(), 'yyyy-MM-dd');
    addEvidence({
      date: today,
      title: newEvidenceTitle,
      category: newEvidenceCategory,
    });
    addXp(today, 25); // +25 XP for evidence wall entry
    
    setNewEvidenceTitle('');
    setIsAddingEvidence(false);
  };

  // Generate heatmap data for the last 90 days
  const heatmapDays = Array.from({ length: 90 }).map((_, i) => {
    const d = subDays(new Date(), 89 - i);
    const dateStr = format(d, 'yyyy-MM-dd');
    const log = dailyLogs[dateStr];
    
    let level = 0;
    if (log) {
      const habitsDone = log.habitsCompleted.filter(h => h.completed).length;
      if (habitsDone > 0) level = 1;
      if (habitsDone > 5) level = 2;
      if (log.frog.status === 'done' && log.morningProtocol.startedFrog) level = 3;
    }
    
    return { date: dateStr, level };
  });

  return (
    <div className="p-4 space-y-8">
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-100">The Journey</h1>
          <p className="text-sm text-gray-400">Day {daysInJourney} of 90</p>
        </div>
        <div className="flex items-center space-x-2 bg-primary-light text-primary px-3 py-1 rounded-full text-sm font-bold border border-primary/30 shadow-[0_0_10px_rgba(232,98,26,0.2)]">
          <Flame className="w-4 h-4 text-primary" />
          <span>Level {Math.floor(Object.values(dailyLogs).reduce((acc, log) => acc + log.xpEarned, 0) / 100) + 1}</span>
        </div>
      </div>

      {/* Phase Progress */}
      <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500 flex items-center">
          <Target className="w-4 h-4 mr-2" /> Phase Progress
        </h2>
        
        <div className="space-y-3">
          {[
            { num: 1, name: 'INSTALLATION', days: '1-30', desc: 'Install the non-negotiable foundation' },
            { num: 2, name: 'DEEPENING', days: '31-60', desc: 'Add second deep work block, English, flow' },
            { num: 3, name: 'COMPOUNDING', days: '61-90', desc: 'Foundation automatic, measure real output' }
          ].map((p) => (
            <div 
              key={p.num}
              className={cn(
                "p-3 rounded-xl border transition-colors",
                phase === p.num ? "bg-primary-light border-primary/30" : 
                phase > p.num ? "bg-surface-hover border-border opacity-60" : "bg-surface border-border"
              )}
            >
              <div className="flex justify-between items-center mb-1">
                <span className={cn(
                  "text-xs font-bold tracking-wider",
                  phase === p.num ? "text-primary" : "text-gray-500"
                )}>PHASE {p.num}: {p.name}</span>
                <span className="text-[10px] text-gray-400 font-medium">Days {p.days}</span>
              </div>
              <p className="text-sm text-gray-300">{p.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Streak Heatmap */}
      <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500 flex items-center">
          <CalendarDays className="w-4 h-4 mr-2" /> 90-Day Heatmap
        </h2>
        <div className="flex flex-wrap gap-1">
          {heatmapDays.map((day, i) => (
            <div 
              key={i}
              title={`${day.date}: Level ${day.level}`}
              className={cn(
                "w-3 h-3 rounded-sm transition-colors",
                day.level === 0 ? "bg-surface-hover" :
                day.level === 1 ? "bg-primary/40" :
                day.level === 2 ? "bg-primary/70" : "bg-primary shadow-[0_0_5px_rgba(232,98,26,0.6)]"
              )}
            />
          ))}
        </div>
        <div className="flex items-center justify-end space-x-2 text-[10px] text-gray-400 font-medium">
          <span>Less</span>
          <div className="flex gap-1">
            <div className="w-3 h-3 rounded-sm bg-surface-hover" />
            <div className="w-3 h-3 rounded-sm bg-primary/40" />
            <div className="w-3 h-3 rounded-sm bg-primary/70" />
            <div className="w-3 h-3 rounded-sm bg-primary" />
          </div>
          <span>More</span>
        </div>
      </div>

      {/* Evidence Wall */}
      <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500 flex items-center">
            <Trophy className="w-4 h-4 mr-2" /> The Evidence Wall
          </h2>
          <button 
            onClick={() => setIsAddingEvidence(!isAddingEvidence)}
            className="p-1.5 bg-surface-hover text-gray-400 rounded-lg hover:bg-border"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        
        <p className="text-xs italic text-gray-500 border-l-2 border-border pl-3 py-1">
          "The belief says you cannot complete things. The wall says otherwise."
        </p>

        {isAddingEvidence && (
          <form onSubmit={handleAddEvidence} className="bg-surface-hover p-3 rounded-xl border border-border space-y-3">
            <input
              type="text"
              placeholder="What did you complete?"
              value={newEvidenceTitle}
              onChange={(e) => setNewEvidenceTitle(e.target.value)}
              className="w-full p-2 text-sm border border-border bg-surface text-gray-100 rounded-lg focus:ring-2 focus:ring-primary outline-none placeholder-gray-500"
              required
            />
            <div className="flex space-x-2">
              <select
                value={newEvidenceCategory}
                onChange={(e) => setNewEvidenceCategory(e.target.value)}
                className="p-2 text-sm border border-border bg-surface text-gray-100 rounded-lg focus:ring-2 focus:ring-primary outline-none"
              >
                <option value="Personal">Personal</option>
                <option value="Study">Study</option>
                <option value="Work">Work</option>
                <option value="Habit">Habit</option>
              </select>
              <button type="submit" className="flex-1 bg-primary text-white text-sm font-bold rounded-lg hover:bg-primary-hover shadow-[0_0_10px_rgba(232,98,26,0.3)]">
                Add Evidence
              </button>
            </div>
          </form>
        )}

        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
          {evidenceWall.map((entry) => (
            <div key={entry.id} className="p-3 border border-border bg-surface-hover rounded-xl hover:border-primary/50 transition-colors">
              <div className="flex justify-between items-start mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary-light border border-primary/20 px-2 py-0.5 rounded">
                  {entry.category}
                </span>
                <span className="text-[10px] text-gray-500 font-medium">{format(new Date(entry.date), 'MMM d, yyyy')}</span>
              </div>
              <p className="text-sm font-medium text-gray-200 leading-snug">{entry.title}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
