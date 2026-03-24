'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { format, differenceInHours, addHours } from 'date-fns';
import { RotateCcw, Plus, AlertTriangle, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function PivotLog() {
  const [mounted, setMounted] = useState(false);
  const { pivotLog, addPivotLog, updatePivotLog, addXp } = useAppStore();
  
  const [isAdding, setIsAdding] = useState(false);
  const [abandoningWhat, setAbandoningWhat] = useState('');
  const [newIdea, setNewIdea] = useState('');
  const [reason, setReason] = useState('hard');

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleLogImpulse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!abandoningWhat.trim() || !newIdea.trim()) return;
    
    addPivotLog({
      date: new Date().toISOString(),
      abandoningWhat,
      newIdea,
      reason,
      resolved: false,
      resolution: '',
    });
    
    setAbandoningWhat('');
    setNewIdea('');
    setReason('hard');
    setIsAdding(false);
    addXp(format(new Date(), 'yyyy-MM-dd'), 15); // +15 XP for logging pivot impulse
  };

  const handleResolve = (id: string, resolution: 'proceed' | 'passed') => {
    updatePivotLog(id, { resolved: true, resolution });
  };

  // Check for pattern alert (3+ entries in 30 days)
  const recentPivots = pivotLog.filter(log => {
    const daysSince = differenceInHours(new Date(), new Date(log.date)) / 24;
    return daysSince <= 30;
  });
  const showPatternAlert = recentPivots.length >= 3;

  return (
    <div className="p-4 space-y-6 pb-24">
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-100">Pivot Log</h1>
          <p className="text-sm text-gray-400">Anti-Pivot Protocol</p>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="p-2 bg-primary-light/30 text-primary rounded-full hover:bg-primary-light/50 border border-primary/20 transition-colors shadow-[0_0_10px_rgba(232,98,26,0.2)]"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {showPatternAlert && (
        <div className="bg-red-950/30 border border-red-500/50 p-4 rounded-2xl flex items-start space-x-3 shadow-[0_0_15px_rgba(239,68,68,0.15)]">
          <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-red-400">Pattern Alert</h3>
            <p className="text-xs text-red-300/80 mt-1 italic">
              "If you see 3+ pivots in 30 days, that is the pattern to confront — not a new project to start."
            </p>
          </div>
        </div>
      )}

      {isAdding && (
        <form onSubmit={handleLogImpulse} className="bg-surface p-5 rounded-2xl border border-border shadow-sm space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400">Log a Pivot Impulse</h2>
          <p className="text-xs text-primary/80">You are not allowed to act on any pivot impulse within 48 hours of it appearing.</p>
          
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">1. What am I thinking of abandoning?</label>
              <input
                type="text"
                value={abandoningWhat}
                onChange={(e) => setAbandoningWhat(e.target.value)}
                placeholder="e.g., GATE preparation"
                className="w-full p-3 border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm bg-surface-hover text-gray-100 placeholder-gray-600"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">2. What is the new idea / direction?</label>
              <input
                type="text"
                value={newIdea}
                onChange={(e) => setNewIdea(e.target.value)}
                placeholder="e.g., Start a YouTube channel"
                className="w-full p-3 border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm bg-surface-hover text-gray-100 placeholder-gray-600"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">3. Honest reason</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full p-3 border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm bg-surface-hover text-gray-100"
              >
                <option value="hard">It became hard / slow / boring</option>
                <option value="strategic">Genuine strategic problem</option>
                <option value="external">External life change</option>
              </select>
            </div>
          </div>

          <button type="submit" className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-hover transition-colors shadow-[0_0_15px_rgba(232,98,26,0.3)]">
            Log Impulse & Start 48h Timer
          </button>
        </form>
      )}

      <div className="space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500">Logged Impulses</h2>
        
        {pivotLog.length === 0 ? (
          <p className="text-sm text-gray-500 italic text-center py-8 bg-surface-hover rounded-xl border border-dashed border-border">No pivot impulses logged yet.</p>
        ) : (
          pivotLog.map((log) => {
            const hoursSince = differenceInHours(new Date(), new Date(log.date));
            const is48hPassed = hoursSince >= 48;
            const hoursLeft = Math.max(0, 48 - hoursSince);
            
            return (
              <div key={log.id} className={cn(
                "p-4 rounded-2xl border transition-colors",
                log.resolved ? "bg-surface-hover border-border opacity-60" : "bg-surface border-primary/30 shadow-sm"
              )}>
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary-light/20 px-2 py-0.5 rounded border border-primary/20">
                    {format(new Date(log.date), 'MMM d, yyyy')}
                  </span>
                  {!log.resolved && (
                    <span className={cn(
                      "text-[10px] font-bold flex items-center",
                      is48hPassed ? "text-emerald-500" : "text-primary"
                    )}>
                      <Clock className="w-3 h-3 mr-1" />
                      {is48hPassed ? '48h Passed' : `${hoursLeft}h left`}
                    </span>
                  )}
                  {log.resolved && (
                    <span className={cn(
                      "text-[10px] font-bold flex items-center",
                      log.resolution === 'proceed' ? "text-red-500" : "text-emerald-500"
                    )}>
                      {log.resolution === 'proceed' ? 'Proceeded' : 'Passed (Just a dip)'}
                    </span>
                  )}
                </div>
                
                <div className="space-y-2 mb-4">
                  <div>
                    <span className="text-xs text-gray-500 font-medium">Abandoning:</span>
                    <p className="text-sm font-semibold text-gray-200">{log.abandoningWhat}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500 font-medium">New Idea:</span>
                    <p className="text-sm font-semibold text-gray-200">{log.newIdea}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500 font-medium">Reason:</span>
                    <p className="text-xs text-gray-400 italic">
                      {log.reason === 'hard' ? 'It became hard/slow/boring' : 
                       log.reason === 'strategic' ? 'Genuine strategic problem' : 'External life change'}
                    </p>
                  </div>
                </div>

                {!log.resolved && is48hPassed && (
                  <div className="pt-3 border-t border-border flex space-x-2">
                    <button 
                      onClick={() => handleResolve(log.id, 'passed')}
                      className="flex-1 py-2 bg-emerald-950/30 text-emerald-400 border border-emerald-500/50 rounded-lg text-xs font-bold hover:bg-emerald-900/50 transition-colors flex items-center justify-center"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-1" /> Passed (Just a dip)
                    </button>
                    <button 
                      onClick={() => handleResolve(log.id, 'proceed')}
                      className="flex-1 py-2 bg-red-950/30 text-red-400 border border-red-500/50 rounded-lg text-xs font-bold hover:bg-red-900/50 transition-colors flex items-center justify-center"
                    >
                      <XCircle className="w-4 h-4 mr-1" /> Proceeding with pivot
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
