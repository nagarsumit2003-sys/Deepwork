'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, Brain, Zap, Shield, ChevronDown, ChevronUp } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

const SCIENCE_CARDS = [
  {
    id: 'dopamine',
    title: 'The Dopamine Baseline',
    icon: Zap,
    color: 'text-amber-500',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20',
    summary: 'Why cheap pleasure ruins your motivation.',
    content: `Dopamine is not just about pleasure; it's the molecule of motivation and drive. 
    
When you engage in high-dopamine activities (scrolling, junk food, porn), your brain releases a massive spike of dopamine. However, what goes up must come down. After a spike, your baseline dopamine drops below its previous level. 

This creates a deficit. You feel unmotivated, lethargic, and crave another cheap hit just to feel "normal." 

**The Fix:** 
Engage in effortful activities (exercise, cold exposure, deep work). These cause a slow, sustained release of dopamine that actually raises your baseline over time, making hard work feel rewarding.`,
  },
  {
    id: 'procrastination',
    title: 'The Procrastination Mechanism',
    icon: Brain,
    color: 'text-primary',
    bg: 'bg-primary/10',
    border: 'border-primary/20',
    summary: 'Procrastination is an emotion regulation problem, not a time management problem.',
    content: `We don't procrastinate because we are lazy. We procrastinate to avoid negative emotions associated with a task (boredom, anxiety, frustration, self-doubt).

When you think about a hard task, your amygdala (the brain's threat detector) perceives it as a threat to your emotional well-being. It triggers a fight-or-flight response, pushing you toward a "safe" activity (like checking your phone).

**The Fix:**
1. **Acknowledge the feeling:** "I am feeling anxious about this task, and that's okay."
2. **Shrink the threat:** Commit to just 5 minutes of work. This bypasses the amygdala's alarm system.
3. **Forgive yourself:** Research shows that forgiving yourself for past procrastination reduces future procrastination.`,
  },
  {
    id: 'neuroplasticity',
    title: 'Self-Directed Neuroplasticity',
    icon: Shield,
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
    summary: 'How to physically rewire your brain through focus.',
    content: `Your brain is not hardwired; it's plastic. It changes its physical structure based on what you pay attention to.

When you focus intensely on a task, your brain releases acetylcholine (which marks neurons for change) and epinephrine (which provides alertness). Later, during deep sleep, the actual rewiring happens.

**The Fix:**
1. **Intense Focus:** You must experience frustration and strain. That feeling of "this is hard" is the trigger for neuroplasticity.
2. **Deep Rest:** The rewiring doesn't happen while you work; it happens while you sleep or do non-sleep deep rest (NSDR).
3. **Repetition:** Fire the same circuits repeatedly to make the new pathway the default.`,
  }
];

export default function ScienceCards() {
  const [mounted, setMounted] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="p-4 space-y-6 pb-24">
      <div className="flex items-center space-x-3 border-b border-border pb-4">
        <Link href="/more" className="p-2 bg-surface-hover rounded-full shadow-sm text-gray-400 hover:bg-border border border-border">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-gray-100">Science Library</h1>
      </div>

      <p className="text-sm text-gray-400">
        Understand the mechanisms behind your behavior to gain control over it.
      </p>

      <div className="space-y-4">
        {SCIENCE_CARDS.map((card) => {
          const isExpanded = expandedId === card.id;
          const Icon = card.icon;

          return (
            <div 
              key={card.id}
              className={cn(
                "bg-surface rounded-2xl border transition-all overflow-hidden",
                isExpanded ? "border-primary/30 shadow-[0_0_15px_rgba(232,98,26,0.1)]" : "border-border hover:border-gray-700"
              )}
            >
              <button 
                onClick={() => setExpandedId(isExpanded ? null : card.id)}
                className="w-full p-5 flex items-start text-left"
              >
                <div className={cn("p-3 rounded-xl mr-4 border", card.bg, card.color, card.border)}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="flex-1 pr-4">
                  <h2 className="text-lg font-bold text-gray-100 mb-1">{card.title}</h2>
                  <p className="text-sm text-gray-400">{card.summary}</p>
                </div>
                <div className="pt-1 text-gray-500">
                  {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </div>
              </button>

              {isExpanded && (
                <div className="px-5 pb-5 pt-2 border-t border-border animate-in fade-in slide-in-from-top-2">
                  <div className="prose prose-invert prose-sm max-w-none">
                    {card.content.split('\n\n').map((paragraph, i) => {
                      if (paragraph.startsWith('**')) {
                        const [bold, ...rest] = paragraph.split('**').filter(Boolean);
                        return (
                          <p key={i} className="text-gray-300 leading-relaxed mt-4">
                            <strong className="text-primary block mb-1">{bold}</strong>
                            {rest.join('')}
                          </p>
                        );
                      }
                      return (
                        <p key={i} className="text-gray-300 leading-relaxed mt-3">
                          {paragraph}
                        </p>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
