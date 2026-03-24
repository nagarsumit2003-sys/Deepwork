'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { format, differenceInDays, subDays } from 'date-fns';
import { Moon, Sun, CheckCircle2, XCircle, TrendingUp, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function SleepTracker() {
  const [mounted, setMounted] = useState(false);
  const { userProfile, getDailyLog, updateDailyLog, dailyLogs } = useAppStore();
  
  const today = format(new Date(), 'yyyy-MM-dd');
  const dailyLog = getDailyLog(today);
  
  const [sleepTime, setSleepTime] = useState(dailyLog.sleepLog.sleepTime);
  const [wakeTime, setWakeTime] = useState(dailyLog.sleepLog.wakeTime);
  const [afternoonSleepAvoided, setAfternoonSleepAvoided] = useState(dailyLog.sleepLog.afternoonSleepAvoided);

  const daysInJourney = differenceInDays(new Date(), new Date(userProfile.journeyStartDate)) + 1;
  
  // Calculate phase target
  let targetWakeTime = '09:00';
  let targetSleepTime = '03:00';
  let phaseName = 'Week 1';
  
  if (daysInJourney > 7 && daysInJourney <= 14) {
    targetWakeTime = '08:00';
    targetSleepTime = '02:00';
    phaseName = 'Week 2';
  } else if (daysInJourney > 14) {
    targetWakeTime = '07:00';
    targetSleepTime = '23:00';
    phaseName = 'Week 3+';
  }

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleSave = () => {
    updateDailyLog(today, {
      sleepLog: {
        sleepTime,
        wakeTime,
        afternoonSleepAvoided
      }
    });
    
    // Add XP if not already claimed for today's sleep log
    // We can just add a small amount of XP for logging
    if (wakeTime && sleepTime && !dailyLog.sleepBonusClaimed) {
      useAppStore.getState().addXp(today, 15); // +15 XP for sleep tracking
      updateDailyLog(today, { sleepBonusClaimed: true });
    }
    
    alert('Sleep log saved!');
  };

  // Generate chart data
  const chartData = Array.from({ length: 14 }).map((_, i) => {
    const d = subDays(new Date(), 13 - i);
    const dateStr = format(d, 'yyyy-MM-dd');
    const log = dailyLogs[dateStr];
    
    let wakeHour = null;
    if (log?.sleepLog?.wakeTime) {
      const [h, m] = log.sleepLog.wakeTime.split(':').map(Number);
      wakeHour = h + m / 60;
    }
    
    return {
      date: format(d, 'MMM d'),
      wakeTime: wakeHour,
    };
  }).filter(d => d.wakeTime !== null);

  return (
    <div className="p-4 space-y-6 pb-24">
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-100">Sleep Tracker</h1>
          <p className="text-sm text-gray-400">21-Day Circadian Reset</p>
        </div>
        <div className="p-2 bg-primary-light text-primary rounded-full shadow-[0_0_10px_rgba(232,98,26,0.2)]">
          <Moon className="w-5 h-5" />
        </div>
      </div>

      {/* Phase Target */}
      <div className="bg-surface-hover border border-border p-5 rounded-2xl flex flex-col space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-primary uppercase tracking-wider">Current Target: {phaseName}</h3>
          <span className="text-xs font-bold bg-primary-light text-primary px-2 py-1 rounded-md border border-primary/20">Day {daysInJourney}</span>
        </div>
        <div className="flex justify-between items-center bg-surface p-3 rounded-xl border border-border">
          <div className="flex flex-col items-center">
            <span className="text-xs text-gray-400 font-medium mb-1">Target Sleep</span>
            <span className="text-lg font-bold text-gray-200">{targetSleepTime}</span>
          </div>
          <div className="h-8 w-px bg-border"></div>
          <div className="flex flex-col items-center">
            <span className="text-xs text-gray-400 font-medium mb-1">Target Wake</span>
            <span className="text-lg font-bold text-primary">{targetWakeTime}</span>
          </div>
        </div>
        <p className="text-xs text-gray-400 italic">
          "The wake time is the anchor, not the sleep time. Do NOT sleep in past your target wake time."
        </p>
      </div>

      {/* Daily Log */}
      <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm space-y-5">
        <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400 flex items-center">
          <Sun className="w-4 h-4 mr-2 text-primary" /> Today's Log
        </h2>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-400 mb-1">Sleep Time (Last Night)</label>
            <input
              type="time"
              value={sleepTime}
              onChange={(e) => setSleepTime(e.target.value)}
              className="w-full p-3 border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm bg-surface-hover text-gray-100 [color-scheme:dark]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 mb-1">Wake Time (Today)</label>
            <input
              type="time"
              value={wakeTime}
              onChange={(e) => setWakeTime(e.target.value)}
              className="w-full p-3 border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm bg-surface-hover text-gray-100 [color-scheme:dark]"
            />
          </div>
        </div>

        <div className="pt-2">
          <label className="flex items-center space-x-3 cursor-pointer p-3 border border-border rounded-xl hover:bg-surface-hover transition-colors">
            <input
              type="checkbox"
              checked={afternoonSleepAvoided}
              onChange={(e) => setAfternoonSleepAvoided(e.target.checked)}
              className="w-5 h-5 text-primary rounded focus:ring-primary bg-surface border-border"
            />
            <div className="flex-1">
              <span className="text-sm font-bold text-gray-200 block">Avoided Afternoon Sleep</span>
              <span className="text-xs text-gray-500">Replaced with 20-min eyes-closed rest if needed</span>
            </div>
          </label>
        </div>

        <button
          onClick={handleSave}
          className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-hover transition-colors shadow-[0_0_15px_rgba(232,98,26,0.3)]"
        >
          Save Log
        </button>
      </div>

      {/* Trend Graph */}
      <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400 flex items-center">
          <TrendingUp className="w-4 h-4 mr-2 text-primary" /> 14-Day Wake Time Trend
        </h2>
        
        {chartData.length > 0 ? (
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#2a2a2a" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis reversed domain={[5, 12]} tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} tickFormatter={(val) => `${val}:00`} />
                <Tooltip 
                  formatter={(value: any) => {
                    const numValue = Number(value);
                    const h = Math.floor(numValue);
                    const m = Math.round((numValue - h) * 60);
                    return [`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`, 'Wake Time'];
                  }}
                  labelStyle={{ fontSize: 12, fontWeight: 'bold', color: '#f3f4f6' }}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #2a2a2a', backgroundColor: '#1f1f1f', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.5)' }}
                />
                <Line type="monotone" dataKey="wakeTime" stroke="#E8621A" strokeWidth={3} dot={{ r: 4, fill: '#E8621A', strokeWidth: 2, stroke: '#141414' }} activeDot={{ r: 6, fill: '#E8621A', stroke: '#fff' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-48 flex items-center justify-center text-sm text-gray-500 italic bg-surface-hover rounded-xl border border-dashed border-border">
            Not enough data yet. Log your wake times to see the trend.
          </div>
        )}
      </div>
    </div>
  );
}
