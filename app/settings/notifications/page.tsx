'use client';

import { ArrowLeft, Bell, Settings2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export default function NotificationsSettings() {
  const [pushEnabled, setPushEnabled] = useState(false);
  const [emailEnabled, setEmailEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState('20:00');

  return (
    <div className="p-4 space-y-6 pb-24">
      <div className="flex items-center space-x-3 border-b border-border pb-4">
        <Link href="/settings" className="p-2 bg-surface-hover rounded-full shadow-sm text-gray-400 hover:bg-border border border-border">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-gray-100">Notifications</h1>
      </div>

      <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary/10 text-primary rounded-lg border border-primary/20">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-gray-100">Push Notifications</h3>
              <p className="text-xs text-gray-400">Daily reminders and updates</p>
            </div>
          </div>
          <button 
            onClick={() => setPushEnabled(!pushEnabled)}
            className={cn(
              "w-12 h-6 rounded-full transition-colors relative",
              pushEnabled ? "bg-primary" : "bg-surface-hover border border-border"
            )}
          >
            <div className={cn(
              "absolute top-1 w-4 h-4 rounded-full bg-white transition-transform",
              pushEnabled ? "left-7" : "left-1 bg-gray-400"
            )} />
          </button>
        </div>

        <div className="flex items-center justify-between border-t border-border pt-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary/10 text-primary rounded-lg border border-primary/20">
              <Settings2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-gray-100">Evening Review Reminder</h3>
              <p className="text-xs text-gray-400">Time to log your day</p>
            </div>
          </div>
          <input 
            type="time" 
            value={reminderTime}
            onChange={(e) => setReminderTime(e.target.value)}
            className="p-2 bg-surface-hover border border-border rounded-lg text-sm text-gray-100 outline-none focus:ring-2 focus:ring-primary [color-scheme:dark]"
          />
        </div>
      </div>
    </div>
  );
}
