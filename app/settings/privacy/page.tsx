'use client';

import { ArrowLeft, Shield, Download, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useAppStore } from '@/lib/store';

export default function PrivacySettings() {
  const { resetApp } = useAppStore();

  const handleExport = () => {
    const dataStr = localStorage.getItem('deepself-storage');
    if (!dataStr) return;
    
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = 'deepself-data.json';

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleDelete = () => {
    if (confirm('Are you absolutely sure you want to delete all your data? This action cannot be undone.')) {
      resetApp();
      alert('Your data has been permanently deleted.');
      window.location.href = '/';
    }
  };

  return (
    <div className="p-4 space-y-6 pb-24">
      <div className="flex items-center space-x-3 border-b border-border pb-4">
        <Link href="/settings" className="p-2 bg-surface-hover rounded-full shadow-sm text-gray-400 hover:bg-border border border-border">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-gray-100">Data & Privacy</h1>
      </div>

      <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm space-y-6">
        <div className="flex items-start space-x-4 border-b border-border pb-6">
          <div className="p-3 bg-primary/10 text-primary rounded-xl border border-primary/20">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-gray-100 mb-1">Local Storage Only</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              All your data is stored locally on your device. We do not collect, transmit, or store your data on any external servers. Your privacy is 100% guaranteed.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <button 
            onClick={handleExport}
            className="w-full flex items-center justify-between p-4 bg-surface-hover border border-border rounded-xl hover:bg-border transition-colors"
          >
            <div className="flex items-center space-x-3">
              <Download className="w-5 h-5 text-gray-400" />
              <div className="text-left">
                <span className="block font-bold text-gray-100">Export Data</span>
                <span className="text-xs text-gray-500">Download a copy of your data</span>
              </div>
            </div>
          </button>

          <button 
            onClick={handleDelete}
            className="w-full flex items-center justify-between p-4 bg-red-950/20 border border-red-500/30 rounded-xl hover:bg-red-950/40 transition-colors"
          >
            <div className="flex items-center space-x-3">
              <Trash2 className="w-5 h-5 text-red-500" />
              <div className="text-left">
                <span className="block font-bold text-red-500">Delete All Data</span>
                <span className="text-xs text-red-400/80">Permanently erase everything</span>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
