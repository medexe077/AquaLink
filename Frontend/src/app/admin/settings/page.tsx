'use client'
import React from 'react';
import AdminHeader from '@/components/admin/AdminHeader';
import SettingsContent from '@/components/admin/SettingsContent';

export default function AdminSettingsPage() {
  return (
    <>
      <AdminHeader activeTab="settings" />
      <div className="flex-1 overflow-auto">
        <SettingsContent />
      </div>
    </>
  );
}
