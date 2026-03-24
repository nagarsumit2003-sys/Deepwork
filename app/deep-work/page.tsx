'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useAppStore } from '@/lib/store';
import { format } from 'date-fns';
import { Play, Square, Settings, BellOff, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

type SessionState = 'setup' | 'active' | 'recovery' | 'completed';
type WorkType = 'GATE Study' | 'Freelance' | 'English Practice' | 'Custom';

export default function DeepWork() {
  const [mounted, setMounted] = useState(false);
  const { addDeepWorkSession, addXp } = useAppStore();
  
  const [sessionState, setSessionState] = useState<SessionState>('setup');
  const [goal, setGoal] = useState('');
  const [workType, setWorkType] = useState<WorkType>('GATE Study');
  const [durationMinutes, setDurationMinutes] = useState(90);
  
  const [timeLeft, setTimeLeft] = useState(durationMinutes * 60);
  const [isActive, setIsActive] = useState(false);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSessionComplete = useCallback(() => {
    setIsActive(false);
    if (timerRef.current) clearInterval(timerRef.current);
    
    // Save session
    const today = format(new Date(), 'yyyy-MM-dd');
    addDeepWorkSession(today, {
      goal,
      startTime: format(new Date(Date.now() - durationMinutes * 60000), 'HH:mm'),
      endTime: format(new Date(), 'HH:mm'),
      type: workType,
      completed: true,
    });
    addXp(today, 40); // +40 XP for deep work session
    
    // Start recovery
    setSessionState('recovery');
    setTimeLeft(15 * 60); // 15 min recovery
    setIsActive(true);
  }, [addDeepWorkSession, addXp, durationMinutes, goal, workType]);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      if (sessionState === 'active') {
        handleSessionComplete();
      } else if (sessionState === 'recovery') {
        setSessionState('completed');
        setIsActive(false);
      }
    }
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft, sessionState, handleSessionComplete]);

  if (!mounted) return null;

  const startSession = () => {
    if (!goal.trim()) {
      alert('Please enter a specific goal for this session.');
      return;
    }
    setSessionState('active');
    setTimeLeft(durationMinutes * 60);
    setIsActive(true);
  };

  const endEarly = () => {
    if (confirm('Are you sure you want to end early? This will not count as a completed session.')) {
      setIsActive(false);
      if (timerRef.current) clearInterval(timerRef.current);
      setSessionState('setup');
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Calculate phase for active session
  const getPhase = () => {
    if (sessionState !== 'active') return null;
    const elapsedMinutes = durationMinutes - (timeLeft / 60);
    
    if (elapsedMinutes < 30) return { name: 'WARM-UP', desc: 'Push through — this discomfort is normal', color: 'text-amber-500', bg: 'bg-amber-50' };
    if (elapsedMinutes < 75) return { name: 'PEAK ZONE', desc: 'You are in the zone', color: 'text-emerald-500', bg: 'bg-emerald-50' };
    return { name: 'WIND-DOWN', desc: 'Finish current thought — rest soon', color: 'text-blue-500', bg: 'bg-blue-50' };
  };

  const phase = getPhase();

  if (sessionState === 'setup') {
    return (
      <div className="p-4 space-y-6">
        <div className="flex items-center justify-between border-b pb-4">
          <h1 className="text-2xl font-bold tracking-tight">Deep Work</h1>
          <Link href="/settings" className="p-2 bg-gray-100 rounded-full text-gray-600 hover:bg-gray-200">
            <Settings className="w-5 h-5" />
          </Link>
        </div>

        <div className="bg-white p-6 rounded-2xl border shadow-sm space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Session Goal (Specific Output)</label>
            <textarea
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g., Solve 5 GATE genetics questions"
              className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none h-24"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Work Type</label>
            <div className="grid grid-cols-2 gap-2">
              {(['GATE Study', 'Freelance', 'English Practice', 'Custom'] as WorkType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => setWorkType(type)}
                  className={cn(
                    "py-2 px-3 rounded-lg text-sm font-medium border transition-colors",
                    workType === type 
                      ? "bg-blue-50 border-blue-200 text-blue-700" 
                      : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                  )}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Duration (Minutes)</label>
            <input
              type="number"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              min={15}
              max={180}
              className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>

          <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex items-start space-x-3">
            <BellOff className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800 font-medium">
              Put your phone in another room now. Do not start until it is out of reach.
            </p>
          </div>

          <button
            onClick={startSession}
            className="w-full py-4 bg-gray-900 text-white rounded-xl font-bold text-lg shadow-md hover:bg-gray-800 transition-colors flex items-center justify-center"
          >
            <Play className="w-5 h-5 mr-2 fill-current" />
            START SESSION
          </button>
        </div>
      </div>
    );
  }

  if (sessionState === 'active') {
    return (
      <div className="fixed inset-0 bg-gray-900 text-white z-50 flex flex-col items-center justify-center p-6">
        <div className="absolute top-8 left-8">
          <button onClick={endEarly} className="text-gray-400 hover:text-white flex items-center text-sm font-medium">
            <ArrowLeft className="w-4 h-4 mr-1" /> End Early
          </button>
        </div>

        <div className="text-center space-y-8 w-full max-w-sm">
          <div>
            <h2 className="text-gray-400 text-sm font-bold uppercase tracking-widest mb-2">Current Goal</h2>
            <p className="text-xl font-medium">{goal}</p>
          </div>

          <div className="py-12">
            <div className="text-8xl font-black tracking-tighter tabular-nums">
              {formatTime(timeLeft)}
            </div>
          </div>

          {phase && (
            <div className={cn("p-4 rounded-2xl border border-opacity-20", phase.bg, phase.color)}>
              <h3 className="font-bold uppercase tracking-wider text-sm mb-1">{phase.name}</h3>
              <p className="text-sm opacity-90">{phase.desc}</p>
            </div>
          )}

          <button
            onClick={handleSessionComplete}
            className="w-full py-4 bg-white text-gray-900 rounded-xl font-bold shadow-lg hover:bg-gray-100 transition-colors flex items-center justify-center"
          >
            <CheckCircle2 className="w-5 h-5 mr-2" />
            MARK COMPLETE
          </button>
        </div>
      </div>
    );
  }

  if (sessionState === 'recovery') {
    return (
      <div className="fixed inset-0 bg-blue-900 text-white z-50 flex flex-col items-center justify-center p-6">
        <div className="text-center space-y-8 w-full max-w-sm">
          <div>
            <h2 className="text-blue-300 text-sm font-bold uppercase tracking-widest mb-2">Recovery Phase</h2>
            <p className="text-2xl font-bold">Rest. Walk. No phone.</p>
            <p className="text-blue-200 mt-4 leading-relaxed">
              Let your brain consolidate. Don't open social media — it erases the consolidation.
            </p>
          </div>

          <div className="py-8">
            <div className="text-7xl font-black tracking-tighter tabular-nums text-blue-100">
              {formatTime(timeLeft)}
            </div>
          </div>

          <button
            onClick={() => setSessionState('completed')}
            className="w-full py-4 bg-blue-800 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors"
          >
            DISMISS
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6 flex flex-col items-center justify-center min-h-[80vh]">
      <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4">
        <CheckCircle2 className="w-10 h-10" />
      </div>
      <h1 className="text-3xl font-black text-center">Session Complete!</h1>
      <p className="text-gray-500 text-center max-w-xs">
        Great job. Your session has been logged and added to your Evidence Wall.
      </p>
      <div className="bg-amber-50 text-amber-700 px-4 py-2 rounded-full font-bold flex items-center">
        +40 XP Earned
      </div>
      <button
        onClick={() => setSessionState('setup')}
        className="mt-8 px-8 py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-colors"
      >
        Done
      </button>
    </div>
  );
}
