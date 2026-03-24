'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { format, addDays } from 'date-fns';
import { CheckCircle2, XCircle, AlertCircle, ArrowRight, Save } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

export default function EveningReview() {
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const { getDailyLog, updateDailyLog, updateFrog, addXp } = useAppStore();
  
  const today = format(new Date(), 'yyyy-MM-dd');
  const tomorrow = format(addDays(new Date(), 1), 'yyyy-MM-dd');
  const dailyLog = getDailyLog(today);
  
  const [frogDone, setFrogDone] = useState<boolean | null>(dailyLog.eveningReview.frogDone);
  const [breakdownNote, setBreakdownNote] = useState(dailyLog.eveningReview.breakdownNote);
  
  const [tomorrowFrogTitle, setTomorrowFrogTitle] = useState('');
  const [tomorrowFrogTime, setTomorrowFrogTime] = useState('');
  const [tomorrowFrogLocation, setTomorrowFrogLocation] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleSave = () => {
    if (frogDone === null) {
      alert('Please answer if you ate the frog today.');
      return;
    }
    if (!tomorrowFrogTitle.trim()) {
      alert('Please set tomorrow\'s frog.');
      return;
    }

    // Save evening review for today
    updateDailyLog(today, {
      eveningReview: {
        frogDone,
        breakdownNote,
        tomorrowFrog: tomorrowFrogTitle,
      }
    });

    // Set frog for tomorrow
    updateFrog(tomorrow, {
      title: tomorrowFrogTitle,
      time: tomorrowFrogTime,
      location: tomorrowFrogLocation,
      status: 'not_started'
    });

    if (!dailyLog.eveningReviewBonusClaimed) {
      addXp(today, 20); // +20 XP for evening review
      updateDailyLog(today, { eveningReviewBonusClaimed: true });
    }
    
    router.push('/');
  };

  return (
    <div className="p-4 space-y-6 pb-24">
      <div className="flex items-center justify-between border-b border-border pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-gray-100">Evening Review</h1>
        <span className="text-sm text-gray-400 font-medium">5 minutes</span>
      </div>

      <div className="space-y-8">
        {/* Question 1 */}
        <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400">1. Did you eat the Frog today?</h2>
          <p className="text-sm text-gray-500 italic mb-2">"{dailyLog.frog.title || 'No frog was set for today'}"</p>
          
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => setFrogDone(true)}
              className={cn(
                "py-3 px-2 rounded-xl border flex flex-col items-center justify-center transition-colors",
                frogDone === true ? "bg-emerald-950/30 border-emerald-500/50 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.2)]" : "bg-surface-hover border-border text-gray-500 hover:bg-border"
              )}
            >
              <CheckCircle2 className="w-6 h-6 mb-1" />
              <span className="text-xs font-bold">Yes</span>
            </button>
            <button
              onClick={() => setFrogDone(false)}
              className={cn(
                "py-3 px-2 rounded-xl border flex flex-col items-center justify-center transition-colors",
                frogDone === false ? "bg-red-950/30 border-red-500/50 text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.2)]" : "bg-surface-hover border-border text-gray-500 hover:bg-border"
              )}
            >
              <XCircle className="w-6 h-6 mb-1" />
              <span className="text-xs font-bold">No</span>
            </button>
            <button
              onClick={() => setFrogDone(null)} // Using null for partial for simplicity, or we can add a 'partial' state
              className={cn(
                "py-3 px-2 rounded-xl border flex flex-col items-center justify-center transition-colors",
                frogDone === null ? "bg-amber-950/30 border-amber-500/50 text-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.2)]" : "bg-surface-hover border-border text-gray-500 hover:bg-border"
              )}
            >
              <AlertCircle className="w-6 h-6 mb-1" />
              <span className="text-xs font-bold">Partial</span>
            </button>
          </div>
        </div>

        {/* Question 2 */}
        <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400">2. What broke down today and when?</h2>
          <p className="text-xs text-gray-500">Optional but encouraged. Diagnose, do not judge.</p>
          <textarea
            value={breakdownNote}
            onChange={(e) => setBreakdownNote(e.target.value)}
            placeholder="e.g., Checked phone at 2 PM, lost 45 mins. Need to move phone to another room."
            className="w-full p-3 border border-border bg-surface-hover text-gray-100 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none resize-none h-24 text-sm placeholder-gray-600"
          />
        </div>

        {/* Question 3 */}
        <div className="bg-primary-light/30 p-5 rounded-2xl border border-primary/20 shadow-sm space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-primary">3. Tomorrow's Frog</h2>
          <p className="text-xs text-primary/80">The ONE task that will matter most tomorrow.</p>
          
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-primary/80 mb-1">What (Specific Output)</label>
              <input
                type="text"
                value={tomorrowFrogTitle}
                onChange={(e) => setTomorrowFrogTitle(e.target.value)}
                placeholder="e.g., Solve 5 GATE genetics questions"
                className="w-full p-3 border border-primary/30 bg-surface text-gray-100 rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm placeholder-gray-600"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-primary/80 mb-1">When (Time)</label>
                <input
                  type="time"
                  value={tomorrowFrogTime}
                  onChange={(e) => setTomorrowFrogTime(e.target.value)}
                  className="w-full p-3 border border-primary/30 bg-surface text-gray-100 rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm [color-scheme:dark]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-primary/80 mb-1">Where (Location)</label>
                <input
                  type="text"
                  value={tomorrowFrogLocation}
                  onChange={(e) => setTomorrowFrogLocation(e.target.value)}
                  placeholder="e.g., Study Desk"
                  className="w-full p-3 border border-primary/30 bg-surface text-gray-100 rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm placeholder-gray-600"
                />
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={handleSave}
          className="w-full py-4 bg-primary text-white rounded-xl font-bold text-lg shadow-[0_0_15px_rgba(232,98,26,0.3)] hover:bg-primary-hover transition-colors flex items-center justify-center"
        >
          <Save className="w-5 h-5 mr-2" />
          SAVE & SLEEP
        </button>
      </div>
    </div>
  );
}
