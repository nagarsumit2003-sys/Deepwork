'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { format } from 'date-fns';
import { Settings, User, Calendar, Bell, Shield, ChevronRight, LogOut, CheckSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function SettingsPage() {
  const [mounted, setMounted] = useState(false);
  const { userProfile, updateUserProfile } = useAppStore();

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

  return (
    <div className="p-4 space-y-6 pb-24">
      <div className="flex items-center justify-between border-b pb-4">
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
      </div>

      {/* Profile Section */}
      <div className="bg-white p-5 rounded-2xl border shadow-sm space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-gray-700 flex items-center">
          <User className="w-4 h-4 mr-2" /> Profile
        </h2>
        
        <div className="flex items-center space-x-4 mb-4">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-3xl">
            {avatar}
          </div>
          <div className="flex-1">
            <label className="block text-xs font-bold text-gray-700 mb-1">Avatar (Emoji)</label>
            <input
              type="text"
              value={avatar}
              onChange={(e) => setAvatar(e.target.value)}
              maxLength={2}
              className="w-16 p-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-center text-xl"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1">Journey Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
          />
        </div>

        <button
          onClick={handleSaveProfile}
          className="w-full py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-colors"
        >
          Save Profile
        </button>
      </div>

      {/* Links */}
      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <Link href="/settings/habits" className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors border-b">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center mr-3">
              <CheckSquare className="w-4 h-4" />
            </div>
            <span className="font-medium text-gray-900">Manage Habits</span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400" />
        </Link>
        <Link href="/settings/notifications" className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors border-b">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center mr-3">
              <Bell className="w-4 h-4" />
            </div>
            <span className="font-medium text-gray-900">Notifications</span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400" />
        </Link>
        <Link href="/settings/privacy" className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center mr-3">
              <Shield className="w-4 h-4" />
            </div>
            <span className="font-medium text-gray-900">Data & Privacy</span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400" />
        </Link>
      </div>

      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <button className="w-full flex items-center justify-between p-4 hover:bg-red-50 transition-colors text-red-600">
          <div className="flex items-center">
            <LogOut className="w-5 h-5 mr-3" />
            <span className="font-medium">Reset App Data</span>
          </div>
        </button>
      </div>
    </div>
  );
}
