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
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Sleep Tracker</h1>
          <p className="text-sm text-gray-500">21-Day Circadian Reset</p>
        </div>
        <div className="p-2 bg-blue-100 text-blue-700 rounded-full">
          <Moon className="w-5 h-5" />
        </div>
      </div>

      {/* Phase Target */}
      <div className="bg-blue-50 border border-blue-200 p-5 rounded-2xl flex flex-col space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-blue-800 uppercase tracking-wider">Current Target: {phaseName}</h3>
          <span className="text-xs font-bold bg-blue-200 text-blue-800 px-2 py-1 rounded-md">Day {daysInJourney}</span>
        </div>
        <div className="flex justify-between items-center bg-white p-3 rounded-xl border border-blue-100">
          <div className="flex flex-col items-center">
            <span className="text-xs text-gray-500 font-medium mb-1">Target Sleep</span>
            <span className="text-lg font-bold text-gray-900">{targetSleepTime}</span>
          </div>
          <div className="h-8 w-px bg-gray-200"></div>
          <div className="flex flex-col items-center">
            <span className="text-xs text-gray-500 font-medium mb-1">Target Wake</span>
            <span className="text-lg font-bold text-blue-600">{targetWakeTime}</span>
          </div>
        </div>
        <p className="text-xs text-blue-700 italic">
          "The wake time is the anchor, not the sleep time. Do NOT sleep in past your target wake time."
        </p>
      </div>

      {/* Daily Log */}
      <div className="bg-white p-5 rounded-2xl border shadow-sm space-y-5">
        <h2 className="text-sm font-bold uppercase tracking-wider text-gray-700 flex items-center">
          <Sun className="w-4 h-4 mr-2" /> Today's Log
        </h2>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Sleep Time (Last Night)</label>
            <input
              type="time"
              value={sleepTime}
              onChange={(e) => setSleepTime(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Wake Time (Today)</label>
            <input
              type="time"
              value={wakeTime}
              onChange={(e) => setWakeTime(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
            />
          </div>
        </div>

        <div className="pt-2">
          <label className="flex items-center space-x-3 cursor-pointer p-3 border rounded-xl hover:bg-gray-50 transition-colors">
            <input
              type="checkbox"
              checked={afternoonSleepAvoided}
              onChange={(e) => setAfternoonSleepAvoided(e.target.checked)}
              className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
            />
            <div className="flex-1">
              <span className="text-sm font-bold text-gray-900 block">Avoided Afternoon Sleep</span>
              <span className="text-xs text-gray-500">Replaced with 20-min eyes-closed rest if needed</span>
            </div>
          </label>
        </div>

        <button
          onClick={handleSave}
          className="w-full py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-colors"
        >
          Save Log
        </button>
      </div>

      {/* Trend Graph */}
      <div className="bg-white p-5 rounded-2xl border shadow-sm space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-gray-700 flex items-center">
          <TrendingUp className="w-4 h-4 mr-2" /> 14-Day Wake Time Trend
        </h2>
        
        {chartData.length > 0 ? (
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis reversed domain={[5, 12]} tick={{ fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(val) => `${val}:00`} />
                <Tooltip 
                  formatter={(value: any) => {
                    const numValue = Number(value);
                    const h = Math.floor(numValue);
                    const m = Math.round((numValue - h) * 60);
                    return [`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`, 'Wake Time'];
                  }}
                  labelStyle={{ fontSize: 12, fontWeight: 'bold', color: '#374151' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Line type="monotone" dataKey="wakeTime" stroke="#2563eb" strokeWidth={3} dot={{ r: 4, fill: '#2563eb', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-48 flex items-center justify-center text-sm text-gray-400 italic bg-gray-50 rounded-xl border border-dashed">
            Not enough data yet. Log your wake times to see the trend.
          </div>
        )}
      </div>
    </div>
  );
}
