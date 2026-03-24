'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { format, differenceInDays } from 'date-fns';
import { CheckCircle2, Circle, Play, Trophy, Sun, Droplets, Coffee, Smartphone, ArrowRight, Wind } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const { userProfile, getDailyLog, updateMorningProtocol, updateFrog, updateDailyLog, addXp } = useAppStore();
  
  const today = format(new Date(), 'yyyy-MM-dd');
  const dailyLog = getDailyLog(today);
  
  const daysInJourney = differenceInDays(new Date(), new Date(userProfile.journeyStartDate)) + 1;
  const phase = daysInJourney <= 30 ? 1 : daysInJourney <= 60 ? 2 : 3;
  
  const [identityIndex, setIdentityIndex] = useState(0);

  useEffect(() => {
    setMounted(true);
    // Rotate identity statement daily based on day of year
    const dayOfYear = Math.floor((new Date().getTime() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24);
    setIdentityIndex(dayOfYear % userProfile.identityStatements.length);
  }, [userProfile.identityStatements.length]);

  if (!mounted) return null;

  const handleMorningProtocolToggle = (key: keyof typeof dailyLog.morningProtocol) => {
    const newValue = !dailyLog.morningProtocol[key];
    updateMorningProtocol(today, key, newValue);
    
    // Check for +30 XP bonus if all 5 are done
    const updatedProtocol = { ...dailyLog.morningProtocol, [key]: newValue };
    const allDone = Object.values(updatedProtocol).every(v => v === true);
    
    if (allDone && !dailyLog.morningBonusClaimed) {
      addXp(today, 30);
      updateDailyLog(today, { morningBonusClaimed: true });
    }
  };

  const handleFrogToggle = () => {
    const newStatus = dailyLog.frog.status === 'done' ? 'not_started' : 'done';
    updateFrog(today, { status: newStatus });
    if (newStatus === 'done') {
      addXp(today, 50); // +50 XP for completing the frog
    }
  };

  const morningItems = [
    { key: 'noPhone', label: 'No phone first 30 min', icon: Smartphone, desc: 'Protects dopamine baseline' },
    { key: 'sunlight', label: 'Morning sunlight / walk', icon: Sun, desc: 'Sets cortisol & serotonin' },
    { key: 'coldShower', label: 'Cold shower (30-60s)', icon: Droplets, desc: '250% dopamine elevation' },
    { key: 'ate', label: 'Ate something', icon: Coffee, desc: 'Fuel for the brain' },
    { key: 'startedFrog', label: 'Ate the Frog (Started it)', icon: Play, desc: 'Start your most important task' },
  ] as const;

  return (
    <div className="p-4 space-y-6">
      {/* Header & Stats Bar */}
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">DeepSelf</h1>
          <p className="text-sm text-gray-500">Day {daysInJourney} of 90 • Phase {phase}</p>
        </div>
        <div className="flex items-center space-x-2 bg-amber-50 text-amber-700 px-3 py-1 rounded-full text-sm font-medium border border-amber-200">
          <Trophy className="w-4 h-4" />
          <span>{dailyLog.xpEarned} XP</span>
        </div>
      </div>

      {/* Identity Statement */}
      <div 
        className="bg-slate-900 text-white p-4 rounded-xl shadow-sm cursor-pointer active:scale-95 transition-transform"
        onClick={() => setIdentityIndex((prev) => (prev + 1) % userProfile.identityStatements.length)}
      >
        <p className="text-sm font-medium leading-relaxed italic">
          "{userProfile.identityStatements[identityIndex]}"
        </p>
      </div>

      {/* The Daily Frog Card */}
      <div className={cn(
        "rounded-2xl border-2 p-5 transition-all",
        dailyLog.frog.status === 'done' 
          ? "bg-emerald-50 border-emerald-200" 
          : "bg-white border-blue-100 shadow-sm"
      )}>
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-blue-600 mb-1">Today's Frog</h2>
            {dailyLog.frog.title ? (
              <p className={cn(
                "text-xl font-semibold",
                dailyLog.frog.status === 'done' && "line-through text-emerald-700"
              )}>
                {dailyLog.frog.title}
              </p>
            ) : (
              <p className="text-gray-400 italic">No frog set for today.</p>
            )}
            {dailyLog.frog.time && (
              <p className="text-sm text-gray-500 mt-1">{dailyLog.frog.time} • {dailyLog.frog.location}</p>
            )}
          </div>
          <button 
            onClick={handleFrogToggle}
            disabled={!dailyLog.frog.title}
            className={cn(
              "w-12 h-12 rounded-full flex items-center justify-center transition-colors",
              !dailyLog.frog.title ? "bg-gray-100 text-gray-300" :
              dailyLog.frog.status === 'done' 
                ? "bg-emerald-500 text-white" 
                : "bg-blue-100 text-blue-600 hover:bg-blue-200"
            )}
          >
            {dailyLog.frog.status === 'done' ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
          </button>
        </div>
        
        {!dailyLog.frog.title ? (
          <Link href="/evening-review" className="block w-full py-2 text-center text-sm font-medium text-blue-600 bg-blue-50 rounded-lg">
            Set your frog now
          </Link>
        ) : dailyLog.frog.status !== 'done' && (
          <Link href="/deep-work" className="flex items-center justify-center w-full py-3 bg-blue-600 text-white rounded-xl font-medium shadow-sm hover:bg-blue-700 transition-colors">
            <Play className="w-4 h-4 mr-2 fill-current" />
            Start Frog Session
          </Link>
        )}
      </div>

      {/* Morning Protocol Checklist */}
      <div>
        <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-3">Morning Protocol</h3>
        <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
          {morningItems.map((item, index) => {
            const isChecked = dailyLog.morningProtocol[item.key];
            const Icon = item.icon;
            return (
              <div 
                key={item.key}
                onClick={() => handleMorningProtocolToggle(item.key)}
                className={cn(
                  "flex items-center p-4 cursor-pointer transition-colors",
                  index !== morningItems.length - 1 && "border-b",
                  isChecked ? "bg-gray-50" : "hover:bg-gray-50"
                )}
              >
                <button className={cn(
                  "flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center mr-4 transition-colors",
                  isChecked ? "bg-blue-500 border-blue-500 text-white" : "border-gray-300 text-transparent"
                )}>
                  <CheckCircle2 className="w-4 h-4" />
                </button>
                <div className="flex-1">
                  <p className={cn(
                    "font-medium",
                    isChecked ? "text-gray-500 line-through" : "text-gray-900"
                  )}>
                    {item.label}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                </div>
                <Icon className={cn("w-5 h-5", isChecked ? "text-gray-300" : "text-gray-400")} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Mindfulness Quick Link */}
      <div className="bg-teal-50 border border-teal-100 p-5 rounded-2xl shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-teal-500 text-white rounded-xl">
              <Wind className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-teal-900">Mindfulness</h3>
              <p className="text-xs text-teal-700">Calm your mind before deep work</p>
            </div>
          </div>
          <Link href="/mindfulness" className="text-xs font-bold text-teal-600 bg-white px-3 py-1.5 rounded-lg border border-teal-200 shadow-sm">
            OPEN
          </Link>
        </div>
      </div>
    </div>
  );
}
