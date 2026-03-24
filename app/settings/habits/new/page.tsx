'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { ArrowLeft, Save } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function NewHabit() {
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const { addHabit } = useAppStore();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [frequency, setFrequency] = useState('daily');
  const [reminderTime, setReminderTime] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !category.trim()) return;

    addHabit({
      title,
      category,
      frequency,
      reminderTime,
      isDefault: false,
      isArchived: false,
      isActive: true,
    });

    router.push('/settings/habits');
  };

  return (
    <div className="p-4 space-y-6 pb-24">
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div className="flex items-center">
          <Link href="/settings/habits" className="mr-3 text-gray-400 hover:text-gray-100 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-gray-100">Add Custom Habit</h1>
        </div>
      </div>

      <form onSubmit={handleSave} className="bg-surface p-5 rounded-2xl border border-border shadow-sm space-y-4">
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-1">Habit Name</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Read 10 pages"
            className="w-full p-3 border border-border bg-surface-hover rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm text-gray-100 placeholder:text-gray-600"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-400 mb-1">Category</label>
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g., Growth, Health, Focus"
            className="w-full p-3 border border-border bg-surface-hover rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm text-gray-100 placeholder:text-gray-600"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-400 mb-1">Frequency</label>
          <select
            value={frequency}
            onChange={(e) => setFrequency(e.target.value)}
            className="w-full p-3 border border-border bg-surface-hover rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm text-gray-100"
          >
            <option value="daily">Daily</option>
            <option value="weekdays">Weekdays</option>
            <option value="weekends">Weekends</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-400 mb-1">Reminder Time (Optional)</label>
          <input
            type="time"
            value={reminderTime}
            onChange={(e) => setReminderTime(e.target.value)}
            className="w-full p-3 border border-border bg-surface-hover rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm text-gray-100"
          />
        </div>

        <button
          type="submit"
          className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-hover transition-colors flex items-center justify-center mt-4"
        >
          <Save className="w-4 h-4 mr-2" />
          Save Habit
        </button>
      </form>
    </div>
  );
}
