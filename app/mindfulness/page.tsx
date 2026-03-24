'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Wind, Play, Square, Settings2, Moon, Zap, Brain, ChevronDown, ChevronUp } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

type BreathingPhase = 'inhale' | 'hold1' | 'exhale' | 'hold2' | 'idle';
type ExerciseType = 'box' | 'relax' | 'energy' | 'sigh' | 'custom';

interface BreathingPattern {
  inhale: number;
  hold1: number;
  exhale: number;
  hold2: number;
}

const PATTERNS: Record<ExerciseType, BreathingPattern> = {
  box: { inhale: 4, hold1: 4, exhale: 4, hold2: 4 },
  relax: { inhale: 4, hold1: 7, exhale: 8, hold2: 0 },
  energy: { inhale: 4, hold1: 0, exhale: 2, hold2: 0 },
  sigh: { inhale: 4, hold1: 1, exhale: 8, hold2: 0 },
  custom: { inhale: 4, hold1: 4, exhale: 4, hold2: 4 },
};

const COLOR_MAP = {
  blue: {
    bg: 'bg-primary-light/10',
    bg100: 'bg-primary-light/20',
    bg600: 'bg-primary',
    bg700: 'hover:bg-primary-hover',
    text600: 'text-primary',
    text900: 'text-gray-100',
    border: 'border-primary/50',
    ring: 'ring-primary/30',
    shadow: 'shadow-[0_0_15px_rgba(232,98,26,0.2)]',
  },
  indigo: {
    bg: 'bg-primary-light/10',
    bg100: 'bg-primary-light/20',
    bg600: 'bg-primary',
    bg700: 'hover:bg-primary-hover',
    text600: 'text-primary',
    text900: 'text-gray-100',
    border: 'border-primary/50',
    ring: 'ring-primary/30',
    shadow: 'shadow-[0_0_15px_rgba(232,98,26,0.2)]',
  },
  amber: {
    bg: 'bg-primary-light/10',
    bg100: 'bg-primary-light/20',
    bg600: 'bg-primary',
    bg700: 'hover:bg-primary-hover',
    text600: 'text-primary',
    text900: 'text-gray-100',
    border: 'border-primary/50',
    ring: 'ring-primary/30',
    shadow: 'shadow-[0_0_15px_rgba(232,98,26,0.2)]',
  },
  emerald: {
    bg: 'bg-primary-light/10',
    bg100: 'bg-primary-light/20',
    bg600: 'bg-primary',
    bg700: 'hover:bg-primary-hover',
    text600: 'text-primary',
    text900: 'text-gray-100',
    border: 'border-primary/50',
    ring: 'ring-primary/30',
    shadow: 'shadow-[0_0_15px_rgba(232,98,26,0.2)]',
  },
  teal: {
    bg: 'bg-primary-light/10',
    bg100: 'bg-primary-light/20',
    bg600: 'bg-primary',
    bg700: 'hover:bg-primary-hover',
    text600: 'text-primary',
    text900: 'text-gray-100',
    border: 'border-primary/50',
    ring: 'ring-primary/30',
    shadow: 'shadow-[0_0_15px_rgba(232,98,26,0.2)]',
  }
} as const;

type ColorKey = keyof typeof COLOR_MAP;

const EXERCISE_INFO: Record<ExerciseType, { title: string, desc: string, color: ColorKey, icon: any }> = {
  box: { title: 'Box Breathing', desc: 'Calm your nervous system and improve focus.', color: 'blue', icon: Brain },
  relax: { title: '4-7-8 Relaxation', desc: 'A natural tranquilizer, great for sleep.', color: 'indigo', icon: Moon },
  energy: { title: 'Energizing', desc: 'Quick inhales and forceful exhales to wake up.', color: 'amber', icon: Zap },
  sigh: { title: 'Physiological Sigh', desc: 'Immediate stress reduction (Huberman style).', color: 'teal', icon: Wind },
  custom: { title: 'Custom', desc: 'Set your own breathing durations.', color: 'emerald', icon: Settings2 },
};

export default function Mindfulness() {
  const [mounted, setMounted] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<ExerciseType>('box');
  const [customPattern, setCustomPattern] = useState<BreathingPattern>(PATTERNS.custom);
  const [showSettings, setShowSettings] = useState(false);
  
  const [state, setState] = useState({
    phase: 'idle' as BreathingPhase,
    timeLeft: 4,
    cycles: 0
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    
    if (isActive) {
      timer = setInterval(() => {
        setState((prev) => {
          if (prev.timeLeft <= 1) {
            const pattern = selectedExercise === 'custom' ? customPattern : PATTERNS[selectedExercise];
            let nextPhase: BreathingPhase = prev.phase;
            let nextDuration = 0;
            let nextCycles = prev.cycles;

            if (prev.phase === 'inhale') {
              if (pattern.hold1 > 0) { nextPhase = 'hold1'; nextDuration = pattern.hold1; }
              else if (pattern.exhale > 0) { nextPhase = 'exhale'; nextDuration = pattern.exhale; }
              else { nextPhase = 'inhale'; nextDuration = pattern.inhale; nextCycles++; }
            } else if (prev.phase === 'hold1') {
              if (pattern.exhale > 0) { nextPhase = 'exhale'; nextDuration = pattern.exhale; }
              else if (pattern.hold2 > 0) { nextPhase = 'hold2'; nextDuration = pattern.hold2; }
              else { nextPhase = 'inhale'; nextDuration = pattern.inhale; nextCycles++; }
            } else if (prev.phase === 'exhale') {
              if (pattern.hold2 > 0) { nextPhase = 'hold2'; nextDuration = pattern.hold2; }
              else { nextPhase = 'inhale'; nextDuration = pattern.inhale; nextCycles++; }
            } else if (prev.phase === 'hold2') {
              nextPhase = 'inhale'; nextDuration = pattern.inhale; nextCycles++;
            } else {
              nextPhase = 'inhale'; nextDuration = pattern.inhale;
            }

            return { phase: nextPhase, timeLeft: nextDuration, cycles: nextCycles };
          }
          return { ...prev, timeLeft: prev.timeLeft - 1 };
        });
      }, 1000);
    } else {
      setState(prev => ({ ...prev, phase: 'idle' }));
    }

    return () => clearInterval(timer);
  }, [isActive, selectedExercise, customPattern]);

  if (!mounted) return null;

  const toggleExercise = () => {
    if (!isActive) {
      const pattern = selectedExercise === 'custom' ? customPattern : PATTERNS[selectedExercise];
      setState({
        phase: 'inhale',
        timeLeft: pattern.inhale,
        cycles: 0
      });
    }
    setIsActive(!isActive);
  };

  const getPhaseText = () => {
    switch (state.phase) {
      case 'inhale': return 'Breathe In';
      case 'hold1': return 'Hold';
      case 'exhale': return 'Breathe Out';
      case 'hold2': return 'Hold';
      default: return 'Ready?';
    }
  };

  const getCircleScale = () => {
    switch (state.phase) {
      case 'inhale': return 1.5;
      case 'hold1': return 1.5;
      case 'exhale': return 1;
      case 'hold2': return 1;
      default: return 1;
    }
  };

  const activeInfo = EXERCISE_INFO[selectedExercise];
  const activePattern = selectedExercise === 'custom' ? customPattern : PATTERNS[selectedExercise];
  const Icon = activeInfo.icon;

  const updateCustomPattern = (key: keyof BreathingPattern, value: number) => {
    const min = (key === 'inhale' || key === 'exhale') ? 1 : 0;
    setCustomPattern(prev => ({ ...prev, [key]: Math.max(min, Math.min(30, value)) }));
  };

  return (
    <div className={cn("p-4 space-y-6 pb-24 min-h-screen transition-colors duration-1000 bg-background")}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Link href="/more" className="p-2 bg-surface-hover rounded-full shadow-sm text-gray-400 hover:bg-border border border-border">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-gray-100">Mindfulness</h1>
        </div>
      </div>

      {!isActive && (
        <div className="grid grid-cols-2 gap-3">
          {(Object.keys(EXERCISE_INFO) as ExerciseType[]).map((type) => {
            const info = EXERCISE_INFO[type];
            const TypeIcon = info.icon;
            const isSelected = selectedExercise === type;
            return (
              <button
                key={type}
                onClick={() => {
                  setSelectedExercise(type);
                  setShowSettings(type === 'custom');
                }}
                className={cn(
                  "p-4 rounded-2xl border text-left transition-all flex flex-col items-start space-y-2",
                  isSelected 
                    ? `bg-surface ${COLOR_MAP[info.color].border} shadow-[0_0_10px_rgba(232,98,26,0.15)] ring-1 ${COLOR_MAP[info.color].ring}` 
                    : "bg-surface-hover border-border hover:bg-border"
                )}
              >
                <div className={cn(
                  "p-2 rounded-xl",
                  isSelected ? `${COLOR_MAP[info.color].bg100} ${COLOR_MAP[info.color].text600}` : "bg-surface text-gray-500 border border-border"
                )}>
                  <TypeIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={cn("font-bold text-sm", isSelected ? COLOR_MAP[info.color].text900 : "text-gray-400")}>
                    {info.title}
                  </h3>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {selectedExercise === 'custom' && !isActive && showSettings && (
        <div className="bg-surface p-5 rounded-3xl border border-border shadow-sm animate-in fade-in slide-in-from-top-4">
          <h3 className="font-bold text-gray-100 mb-4 flex items-center">
            <Settings2 className="w-4 h-4 mr-2 text-primary" />
            Custom Pattern (seconds)
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {(Object.keys(customPattern) as Array<keyof BreathingPattern>).map((key) => (
              <div key={key} className="space-y-1">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {key.replace('1', ' (After Inhale)').replace('2', ' (After Exhale)')}
                </label>
                <div className="flex items-center space-x-2">
                  <button 
                    onClick={() => updateCustomPattern(key, customPattern[key] - 1)}
                    className="w-8 h-8 rounded-full bg-surface-hover border border-border flex items-center justify-center text-gray-400 hover:bg-border hover:text-gray-200 transition-colors"
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-bold text-lg text-gray-200">{customPattern[key]}</span>
                  <button 
                    onClick={() => updateCustomPattern(key, customPattern[key] + 1)}
                    className="w-8 h-8 rounded-full bg-surface-hover border border-border flex items-center justify-center text-gray-400 hover:bg-border hover:text-gray-200 transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {isActive && (
        <div className="bg-surface p-4 rounded-2xl border border-border shadow-sm space-y-2 animate-in fade-in slide-in-from-top-2">
          <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-gray-500">
            <span>{state.phase}</span>
            <span>{state.timeLeft}s left</span>
          </div>
          <div className="h-1.5 w-full bg-surface-hover rounded-full overflow-hidden border border-border">
            <motion.div 
              className={cn("h-full", COLOR_MAP[activeInfo.color].bg600)}
              initial={{ width: '100%' }}
              animate={{ width: '0%' }}
              key={`${state.phase}-${state.cycles}`}
              transition={{ duration: activePattern[state.phase as keyof BreathingPattern] || 0, ease: "linear" }}
            />
          </div>
        </div>
      )}

      <div className="bg-surface p-6 rounded-3xl border border-border shadow-sm text-center relative overflow-hidden">
        {!isActive && (
          <div className="mb-6 animate-in fade-in">
            <div className={cn(`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 ${COLOR_MAP[activeInfo.color].bg100} ${COLOR_MAP[activeInfo.color].text600}`)}>
              <Icon className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-gray-100 mb-2">{activeInfo.title}</h2>
            <p className="text-sm text-gray-400 mb-4">{activeInfo.desc}</p>
            <div className="flex items-center justify-center space-x-2 text-xs font-bold text-gray-500 bg-surface-hover border border-border py-2 px-4 rounded-full inline-flex">
              <span>IN: {activePattern.inhale}s</span>
              <span>•</span>
              <span>HOLD: {activePattern.hold1}s</span>
              <span>•</span>
              <span>OUT: {activePattern.exhale}s</span>
              <span>•</span>
              <span>HOLD: {activePattern.hold2}s</span>
            </div>
          </div>
        )}

        <div className={cn("relative flex items-center justify-center transition-all duration-500", isActive ? "h-80 my-4" : "h-64 my-8")}>
          {/* Breathing Circle */}
          <motion.div
            className={cn(`absolute w-32 h-32 rounded-full opacity-50 ${COLOR_MAP[activeInfo.color].bg100}`)}
            animate={{ scale: getCircleScale() }}
            transition={{ 
              duration: state.phase === 'idle' ? 1 : activePattern[state.phase], 
              ease: "linear" 
            }}
          />
          <motion.div
            className={cn(`absolute w-32 h-32 border-4 rounded-full ${COLOR_MAP[activeInfo.color].border}`)}
            animate={{ scale: getCircleScale() }}
            transition={{ 
              duration: state.phase === 'idle' ? 1 : activePattern[state.phase], 
              ease: "linear" 
            }}
          />
          
          {/* Inner Content */}
          <div className="z-10 flex flex-col items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.span
                key={state.phase}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className={cn(`text-lg font-bold uppercase tracking-widest ${COLOR_MAP[activeInfo.color].text900}`)}
              >
                {getPhaseText()}
              </motion.span>
            </AnimatePresence>
            {isActive && (
              <span className={cn(`text-4xl font-black mt-2 ${COLOR_MAP[activeInfo.color].text600}`)}>
                {state.timeLeft}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col items-center space-y-4 mt-4">
          <button
            onClick={toggleExercise}
            className={cn(
              "flex items-center justify-center w-full py-4 rounded-2xl font-bold text-lg transition-all shadow-lg",
              isActive 
                ? "bg-red-950/30 text-red-500 hover:bg-red-900/50 border border-red-500/50 shadow-none" 
                : `${COLOR_MAP[activeInfo.color].bg600} text-white ${COLOR_MAP[activeInfo.color].bg700} ${COLOR_MAP[activeInfo.color].shadow}`
            )}
          >
            {isActive ? (
              <>
                <Square className="w-5 h-5 mr-2 fill-current" /> Stop Exercise
              </>
            ) : (
              <>
                <Play className="w-5 h-5 mr-2 fill-current" /> Start Breathing
              </>
            )}
          </button>
          
          {isActive && (
            <p className="text-sm text-gray-500 font-medium animate-in fade-in">
              Cycles completed: <span className={cn(`font-bold ${COLOR_MAP[activeInfo.color].text600}`)}>{state.cycles}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
