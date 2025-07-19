'use client'
import React from 'react';
import useSWR from 'swr';
import AdminHeader from '@/components/admin/AdminHeader';
import UserRequestsContent from '@/components/admin/UserRequestsContent';
import { fetcher, buildApiUrl } from '@/lib/api';

export default function PendingReviewsPage() {
  // Fetch pending reviews data with SWR
  const { data: pendingReviews, error, isLoading, mutate } = useSWR(
    buildApiUrl('/api/admin/pending-reviews'),
    fetcher,
    {
      refreshInterval: 10000, // Refresh every 10 seconds for pending reviews
      revalidateOnFocus: true,
    }
  );

  return (
    <>
      <AdminHeader activeTab="user-requests" />
      <div className="flex-1 overflow-auto">
        <UserRequestsContent 
          pendingReviews={pendingReviews}
          isLoading={isLoading}
          error={error}
          onRefresh={() => mutate()}
        />
      </div>
    </>
  );
}
