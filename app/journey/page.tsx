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
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">The Journey</h1>
          <p className="text-sm text-gray-500">Day {daysInJourney} of 90</p>
        </div>
        <div className="flex items-center space-x-2 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium border border-blue-200">
          <Flame className="w-4 h-4 text-orange-500" />
          <span>Level {Math.floor(Object.values(dailyLogs).reduce((acc, log) => acc + log.xpEarned, 0) / 100) + 1}</span>
        </div>
      </div>

      {/* Phase Progress */}
      <div className="bg-white p-5 rounded-2xl border shadow-sm space-y-4">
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
                phase === p.num ? "bg-blue-50 border-blue-200" : 
                phase > p.num ? "bg-gray-50 border-gray-200 opacity-60" : "bg-white border-gray-100"
              )}
            >
              <div className="flex justify-between items-center mb-1">
                <span className={cn(
                  "text-xs font-bold tracking-wider",
                  phase === p.num ? "text-blue-700" : "text-gray-500"
                )}>PHASE {p.num}: {p.name}</span>
                <span className="text-[10px] text-gray-400 font-medium">Days {p.days}</span>
              </div>
              <p className="text-sm text-gray-600">{p.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Streak Heatmap */}
      <div className="bg-white p-5 rounded-2xl border shadow-sm space-y-4">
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
                day.level === 0 ? "bg-gray-100" :
                day.level === 1 ? "bg-emerald-200" :
                day.level === 2 ? "bg-emerald-400" : "bg-emerald-600"
              )}
            />
          ))}
        </div>
        <div className="flex items-center justify-end space-x-2 text-[10px] text-gray-400 font-medium">
          <span>Less</span>
          <div className="flex gap-1">
            <div className="w-3 h-3 rounded-sm bg-gray-100" />
            <div className="w-3 h-3 rounded-sm bg-emerald-200" />
            <div className="w-3 h-3 rounded-sm bg-emerald-400" />
            <div className="w-3 h-3 rounded-sm bg-emerald-600" />
          </div>
          <span>More</span>
        </div>
      </div>

      {/* Evidence Wall */}
      <div className="bg-white p-5 rounded-2xl border shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500 flex items-center">
            <Trophy className="w-4 h-4 mr-2" /> The Evidence Wall
          </h2>
          <button 
            onClick={() => setIsAddingEvidence(!isAddingEvidence)}
            className="p-1.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        
        <p className="text-xs italic text-gray-500 border-l-2 border-gray-300 pl-3 py-1">
          "The belief says you cannot complete things. The wall says otherwise."
        </p>

        {isAddingEvidence && (
          <form onSubmit={handleAddEvidence} className="bg-gray-50 p-3 rounded-xl border border-gray-200 space-y-3">
            <input
              type="text"
              placeholder="What did you complete?"
              value={newEvidenceTitle}
              onChange={(e) => setNewEvidenceTitle(e.target.value)}
              className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
            <div className="flex space-x-2">
              <select
                value={newEvidenceCategory}
                onChange={(e) => setNewEvidenceCategory(e.target.value)}
                className="p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
              >
                <option value="Personal">Personal</option>
                <option value="Study">Study</option>
                <option value="Work">Work</option>
                <option value="Habit">Habit</option>
              </select>
              <button type="submit" className="flex-1 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700">
                Add Evidence
              </button>
            </div>
          </form>
        )}

        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
          {evidenceWall.map((entry) => (
            <div key={entry.id} className="p-3 border rounded-xl hover:border-blue-200 transition-colors">
              <div className="flex justify-between items-start mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                  {entry.category}
                </span>
                <span className="text-[10px] text-gray-400 font-medium">{format(new Date(entry.date), 'MMM d, yyyy')}</span>
              </div>
              <p className="text-sm font-medium text-gray-900 leading-snug">{entry.title}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
