'use client'
import React, { useState } from 'react';
import useSWR from 'swr';
import AdminHeader from '@/components/admin/AdminHeader';
import PondOwnersContent from '@/components/admin/PondOwnersContent';
import { fetcher, buildApiUrl } from '@/lib/api';

export default function FarmersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Fetch farmers data with SWR
  const { data: farmersData, error, isLoading, mutate } = useSWR(
    buildApiUrl('/api/admin/farmers', { search: searchTerm, status: statusFilter }),
    fetcher,
    {
      refreshInterval: 30000, // Refresh every 30 seconds
      revalidateOnFocus: true,
    }
  );

  return (
    <>
      <AdminHeader activeTab="pond-owners" />
      <div className="flex-1 overflow-auto">
        <PondOwnersContent 
          farmersData={farmersData}
          isLoading={isLoading}
          error={error}
          onRefresh={() => mutate()}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
        />
      </div>
    </>
  );
}
