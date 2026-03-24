'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { format } from 'date-fns';
import { Settings, User, Calendar, Bell, Shield, ChevronRight, LogOut, CheckSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function SettingsPage() {
  const [mounted, setMounted] = useState(false);
  const { userProfile, updateUserProfile, resetApp } = useAppStore();

  const [name, setName] = useState(userProfile.name);
  const [avatar, setAvatar] = useState(userProfile.avatar);
  const [startDate, setStartDate] = useState(userProfile.journeyStartDate);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleSaveProfile = () => {
    updateUserProfile({ name, avatar, journeyStartDate: startDate });
    alert('Profile saved!');
  };

  const handleReset = () => {
    if (confirm('Are you absolutely sure you want to reset all app data? This cannot be undone.')) {
      resetApp();
      alert('App data has been reset.');
      window.location.href = '/';
    }
  };

  return (
    <div className="p-4 space-y-6 pb-24">
      <div className="flex items-center justify-between border-b border-border pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-gray-100">Settings</h1>
      </div>

      {/* Profile Section */}
      <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400 flex items-center">
          <User className="w-4 h-4 mr-2" /> Profile
        </h2>
        
        <div className="flex items-center space-x-4 mb-4">
          <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center text-3xl border border-primary/30">
            {avatar}
          </div>
          <div className="flex-1">
            <label className="block text-xs font-bold text-gray-400 mb-1">Avatar (Emoji)</label>
            <input
              type="text"
              value={avatar}
              onChange={(e) => setAvatar(e.target.value)}
              maxLength={2}
              className="w-16 p-2 border border-border bg-surface-hover rounded-xl focus:ring-2 focus:ring-primary outline-none text-center text-xl text-gray-100"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-400 mb-1">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-3 border border-border bg-surface-hover rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm text-gray-100"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-400 mb-1">Journey Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full p-3 border border-border bg-surface-hover rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm text-gray-100"
          />
        </div>

        <button
          onClick={handleSaveProfile}
          className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-hover transition-colors"
        >
          Save Profile
        </button>
      </div>

      {/* Links */}
      <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden">
        <Link href="/settings/habits" className="flex items-center justify-between p-4 hover:bg-surface-hover transition-colors border-b border-border">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center mr-3 border border-primary/20">
              <CheckSquare className="w-4 h-4" />
            </div>
            <span className="font-medium text-gray-100">Manage Habits</span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-500" />
        </Link>
        <Link href="/settings/notifications" className="flex items-center justify-between p-4 hover:bg-surface-hover transition-colors border-b border-border">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center mr-3 border border-primary/20">
              <Bell className="w-4 h-4" />
            </div>
            <span className="font-medium text-gray-100">Notifications</span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-500" />
        </Link>
        <Link href="/settings/privacy" className="flex items-center justify-between p-4 hover:bg-surface-hover transition-colors">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center mr-3 border border-primary/20">
              <Shield className="w-4 h-4" />
            </div>
            <span className="font-medium text-gray-100">Data & Privacy</span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-500" />
        </Link>
      </div>

      <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden">
        <button onClick={handleReset} className="w-full flex items-center justify-between p-4 hover:bg-red-950/30 transition-colors text-red-500">
          <div className="flex items-center">
            <LogOut className="w-5 h-5 mr-3" />
            <span className="font-medium">Reset App Data</span>
          </div>
        </button>
      </div>
    </div>
  );
}
