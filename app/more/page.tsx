'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { format } from 'date-fns';
import { Settings, Moon, BookOpen, RotateCcw, CheckSquare, ChevronRight, User, Wind } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function More() {
  const [mounted, setMounted] = useState(false);
  const { userProfile } = useAppStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const menuItems = [
    { href: '/evening-review', label: 'Evening Review', icon: CheckSquare, desc: '5-minute nightly reflection', color: 'text-indigo-500', bg: 'bg-indigo-50' },
    { href: '/sleep', label: 'Sleep Tracker', icon: Moon, desc: '21-Day Circadian Reset', color: 'text-blue-500', bg: 'bg-blue-50' },
    { href: '/belief-journal', label: 'Belief Journal', icon: BookOpen, desc: '5-min daily rewiring protocol', color: 'text-emerald-500', bg: 'bg-emerald-50' },
    { href: '/pivot-log', label: 'Pivot Log', icon: RotateCcw, desc: 'Anti-Pivot Protocol (48h rule)', color: 'text-amber-500', bg: 'bg-amber-50' },
    { href: '/mindfulness', label: 'Mindfulness', icon: Wind, desc: 'Breathing exercises to calm your mind', color: 'text-teal-500', bg: 'bg-teal-50' },
    { href: '/settings', label: 'Settings', icon: Settings, desc: 'Profile, Habits, Notifications', color: 'text-gray-500', bg: 'bg-gray-50' },
  ];

  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <h1 className="text-2xl font-bold tracking-tight">More</h1>
      </div>

      {/* Profile Summary */}
      <div className="bg-white p-5 rounded-2xl border shadow-sm flex items-center space-x-4">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-3xl">
          {userProfile.avatar}
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-900">{userProfile.name}</h2>
          <p className="text-sm text-gray-500">Started {format(new Date(userProfile.journeyStartDate), 'MMM d, yyyy')}</p>
        </div>
      </div>

      {/* Menu List */}
      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          return (
            <Link 
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center p-4 hover:bg-gray-50 transition-colors",
                index !== menuItems.length - 1 && "border-b"
              )}
            >
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mr-4", item.bg, item.color)}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-gray-900">{item.label}</p>
                <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
