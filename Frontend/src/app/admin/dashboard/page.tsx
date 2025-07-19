'use client'
import React from 'react';
import useSWR from 'swr';
import AdminHeader from '@/components/admin/AdminHeader';
import OverviewContent from '@/components/admin/OverviewContent';
import { fetcher, buildApiUrl } from '@/lib/api';

export default function AdminDashboardPage() {
  // Fetch dashboard stats with SWR
  const { data: stats, error, isLoading } = useSWR(
    buildApiUrl('/api/admin/stats'),
    fetcher,
    {
      refreshInterval: 30000, // Refresh every 30 seconds
      revalidateOnFocus: true,
    }
  );

  return (
    <>
      <AdminHeader activeTab="overview" />
      <div className="flex-1 overflow-auto">
        <OverviewContent
          stats={stats}
          isLoading={isLoading}
          error={error}
        />
      </div>
    </>
  );
}