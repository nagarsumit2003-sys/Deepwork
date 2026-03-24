'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { format } from 'date-fns';
import { BookOpen, CheckCircle2, ArrowRight, Save, Brain } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

export default function BeliefJournal() {
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const { userProfile, getDailyLog, updateDailyLog, evidenceWall, addXp, dailyLogs } = useAppStore();
  
  const today = format(new Date(), 'yyyy-MM-dd');
  const dailyLog = getDailyLog(today);
  
  const [step, setStep] = useState(1);
  const [evidenceUsed, setEvidenceUsed] = useState('');
  const [identityStatement, setIdentityStatement] = useState(userProfile.identityStatements[0]);

  const [view, setView] = useState<'entry' | 'archive'>('entry');

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleSave = () => {
    if (!evidenceUsed.trim() || !identityStatement.trim()) {
      alert('Please complete all fields.');
      return;
    }

    updateDailyLog(today, {
      beliefEntry: {
        evidenceUsed,
        identityStatement,
        beliefNoticed: 'andar se pata hai chhod dunga'
      }
    });

    if (!dailyLog.beliefBonusClaimed) {
      addXp(today, 25); // +25 XP for belief journal entry
      updateDailyLog(today, { beliefBonusClaimed: true });
    }
    
    setView('archive');
  };

  const pastEntries = Object.values(dailyLogs)
    .filter(log => log.beliefEntry && log.beliefEntry.evidenceUsed)
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="p-4 space-y-6 pb-24">
      <div className="flex items-center justify-between border-b border-border pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-gray-100">Belief Journal</h1>
        <div className="flex bg-surface-hover p-1 rounded-lg border border-border">
          <button 
            onClick={() => setView('entry')}
            className={cn("px-3 py-1.5 text-xs font-bold rounded-md transition-colors", view === 'entry' ? "bg-primary text-white shadow-[0_0_10px_rgba(232,98,26,0.3)]" : "text-gray-400 hover:text-gray-200")}
          >
            Entry
          </button>
          <button 
            onClick={() => setView('archive')}
            className={cn("px-3 py-1.5 text-xs font-bold rounded-md transition-colors", view === 'archive' ? "bg-primary text-white shadow-[0_0_10px_rgba(232,98,26,0.3)]" : "text-gray-400 hover:text-gray-200")}
          >
            Archive
          </button>
        </div>
      </div>

      {view === 'entry' ? (
        <>
          <div className="bg-primary-light/30 border border-primary/20 p-4 rounded-2xl flex items-start space-x-3">
            <Brain className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-primary">Daily Rewiring Protocol</h3>
              <p className="text-xs text-primary/80 mt-1 italic">
                "Insight tells you the belief is wrong. Practice builds the neural pathway that replaces it."
              </p>
            </div>
          </div>

          <div className="space-y-6">
            {/* Step 1 */}
            <div className={cn("bg-surface p-5 rounded-2xl border border-border shadow-sm space-y-4 transition-opacity", step < 1 ? "opacity-50 pointer-events-none" : "opacity-100")}>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400">Step 1: Notice the old belief</h2>
                {step > 1 && <CheckCircle2 className="w-5 h-5 text-primary" />}
              </div>
              <p className="text-sm text-gray-400">When you hear <span className="font-bold italic text-gray-200">"andar se pata hai chhod dunga"</span> today — label it:</p>
              <div className="bg-surface-hover p-4 rounded-xl border border-border">
                <p className="text-sm font-medium text-gray-300 italic text-center">
                  "That is the old belief. Not present-day evidence."
                </p>
              </div>
              {step === 1 && (
                <button 
                  onClick={() => setStep(2)}
                  className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-hover transition-colors flex items-center justify-center shadow-[0_0_15px_rgba(232,98,26,0.3)]"
                >
                  Acknowledged <ArrowRight className="w-4 h-4 ml-2" />
                </button>
              )}
            </div>

            {/* Step 2 */}
            <div className={cn("bg-surface p-5 rounded-2xl border border-border shadow-sm space-y-4 transition-opacity", step < 2 ? "opacity-50 pointer-events-none" : "opacity-100")}>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400">Step 2: Counter it</h2>
                {step > 2 && <CheckCircle2 className="w-5 h-5 text-primary" />}
              </div>
              <p className="text-sm text-gray-400">Add one specific piece of evidence from your life.</p>
              
              <div className="space-y-3">
                <select
                  value={evidenceUsed}
                  onChange={(e) => setEvidenceUsed(e.target.value)}
                  className="w-full p-3 border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm bg-surface-hover text-gray-100"
                >
                  <option value="" disabled className="text-gray-500">Select from Evidence Wall...</option>
                  {evidenceWall.map(e => (
                    <option key={e.id} value={e.title}>{e.title}</option>
                  ))}
                </select>
                <div className="text-center text-xs text-gray-500 font-bold uppercase">OR</div>
                <input
                  type="text"
                  value={evidenceUsed}
                  onChange={(e) => setEvidenceUsed(e.target.value)}
                  placeholder="Type custom evidence..."
                  className="w-full p-3 border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm bg-surface-hover text-gray-100 placeholder-gray-600"
                />
              </div>

              {step === 2 && (
                <button 
                  onClick={() => {
                    if (!evidenceUsed.trim()) {
                      alert('Please provide evidence.');
                      return;
                    }
                    setStep(3);
                  }}
                  className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-hover transition-colors flex items-center justify-center shadow-[0_0_15px_rgba(232,98,26,0.3)]"
                >
                  Next <ArrowRight className="w-4 h-4 ml-2" />
                </button>
              )}
            </div>

            {/* Step 3 */}
            <div className={cn("bg-surface p-5 rounded-2xl border border-border shadow-sm space-y-4 transition-opacity", step < 3 ? "opacity-50 pointer-events-none" : "opacity-100")}>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400">Step 3: Identity Statement</h2>
                {step > 3 && <CheckCircle2 className="w-5 h-5 text-primary" />}
              </div>
              <p className="text-sm text-gray-400">Say or write one sentence about who you are becoming.</p>
              
              <div className="space-y-3">
                <select
                  value={identityStatement}
                  onChange={(e) => setIdentityStatement(e.target.value)}
                  className="w-full p-3 border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm bg-surface-hover text-gray-100"
                >
                  {userProfile.identityStatements.map((stmt, i) => (
                    <option key={i} value={stmt}>{stmt}</option>
                  ))}
                </select>
                <div className="text-center text-xs text-gray-500 font-bold uppercase">OR</div>
                <input
                  type="text"
                  value={identityStatement}
                  onChange={(e) => setIdentityStatement(e.target.value)}
                  placeholder="Type custom identity statement..."
                  className="w-full p-3 border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm bg-surface-hover text-gray-100 placeholder-gray-600"
                />
              </div>

              {step === 3 && (
                <button 
                  onClick={handleSave}
                  className="w-full py-4 bg-primary text-white rounded-xl font-bold text-lg shadow-[0_0_15px_rgba(232,98,26,0.3)] hover:bg-primary-hover transition-colors flex items-center justify-center"
                >
                  <Save className="w-5 h-5 mr-2" />
                  SAVE ENTRY
                </button>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-surface p-4 rounded-2xl border border-border shadow-sm text-center">
              <p className="text-2xl font-bold text-primary">{pastEntries.length}</p>
              <p className="text-[10px] font-bold uppercase text-gray-500">Total Entries</p>
            </div>
            <div className="bg-surface p-4 rounded-2xl border border-border shadow-sm text-center">
              <p className="text-2xl font-bold text-primary">{Array.from(new Set(pastEntries.map(e => e.beliefEntry.evidenceUsed))).length}</p>
              <p className="text-[10px] font-bold uppercase text-gray-500">Unique Evidence</p>
            </div>
          </div>

          <div className="space-y-4">
            {pastEntries.length === 0 ? (
              <div className="text-center py-12 text-gray-500 italic bg-surface-hover rounded-xl border border-dashed border-border">
                No entries yet. Start rewiring today.
              </div>
            ) : (
              pastEntries.map((entry) => (
                <div key={entry.date} className="bg-surface p-5 rounded-2xl border border-border shadow-sm space-y-3">
                  <div className="flex justify-between items-center border-b border-border pb-2">
                    <span className="text-xs font-bold text-gray-500">{format(new Date(entry.date), 'MMMM d, yyyy')}</span>
                    <BookOpen className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase text-gray-500 mb-1">Evidence Used</p>
                    <p className="text-sm text-gray-200 font-medium italic">"{entry.beliefEntry.evidenceUsed}"</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase text-gray-500 mb-1">Identity Statement</p>
                    <p className="text-sm text-primary font-bold">"{entry.beliefEntry.identityStatement}"</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
