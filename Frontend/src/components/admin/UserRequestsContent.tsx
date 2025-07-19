'use client'
import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  FileText, 
  Download, 
  Eye, 
  Check, 
  X, 
  Clock, 
  Search,
  Filter,
  MoreHorizontal,
  User,
  Phone,
  Mail,
  Calendar
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AdminRequest } from '@/lib/types';

interface UserRequestsContentProps {
  pendingReviews?: {
    data: any[];
    current_page: number;
    last_page: number;
    total: number;
  };
  isLoading?: boolean;
  error?: any;
  onRefresh?: () => void;
}

const UserRequestsContent: React.FC<UserRequestsContentProps> = ({
  pendingReviews,
  isLoading,
  error,
  onRefresh
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<any | null>(null);

  const requests = pendingReviews?.data || [];

  // Handle loading state
  if (isLoading) {
    return (
      <div className="p-8">
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-6 shadow-sm animate-pulse">
              <div className="flex items-center space-x-4">
                <div className="h-12 w-12 bg-gray-200 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Handle error state
  if (error) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <FileText className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-red-800 mb-2">Error Loading Requests</h3>
          <p className="text-red-600 mb-4">Failed to load pending review requests. Please try again.</p>
          <Button onClick={onRefresh} variant="outline">
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  const handleApprove = async (farmerId: string) => {
    try {
      const response = await fetch(`/api/admin/farmers/${farmerId}/approve`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth-token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ notes: 'Approved by admin' }),
      });

      if (response.ok) {
        onRefresh?.(); // Refresh the data
        setSelectedRequest(null);
      } else {
        console.error('Failed to approve farmer');
      }
    } catch (error) {
      console.error('Error approving farmer:', error);
    }
  };

  const handleReject = async (farmerId: string, reason: string) => {
    try {
      const response = await fetch(`/api/admin/farmers/${farmerId}/reject`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth-token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reason: reason || 'Documents rejected by admin',
          notes: 'Rejected by admin'
        }),
      });

      if (response.ok) {
        onRefresh?.(); // Refresh the data
        setSelectedRequest(null);
      } else {
        console.error('Failed to reject farmer');
      }
    } catch (error) {
      console.error('Error rejecting farmer:', error);
    }
  };

  // Since the API returns farmers pending review, we'll adapt the data structure
  const filteredRequests = requests.filter(farmer =>
    searchTerm === '' ||
    farmer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    farmer.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending_review: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: 'Pending Review' },
      active: { color: 'bg-green-100 text-green-800 border-green-200', label: 'Active' },
      rejected: { color: 'bg-red-100 text-red-800 border-red-200', label: 'Rejected' },
      pending_documents: { color: 'bg-blue-100 text-blue-800 border-blue-200', label: 'Pending Documents' },
      banned: { color: 'bg-gray-100 text-gray-800 border-gray-200', label: 'Banned' }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || 
                  { color: 'bg-gray-100 text-gray-800 border-gray-200', label: status };

    return (
      <Badge className={`${config.color} border`}>
        {config.label}
      </Badge>
    );
  };

  const getDocumentTypeLabel = (type: string) => {
    const typeLabels = {
      commerce_register: 'Commerce Register',
      license: 'Business License',
      permit: 'Operating Permit'
    };
    return typeLabels[type as keyof typeof typeLabels] || type;
  };

  const renderRequestDetails = () => {
    if (!selectedRequest) return null;

    return (
      <motion.div
        initial={{ opacity: 0, x: 300 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 300 }}
        className="fixed right-0 top-0 h-full w-96 bg-white shadow-xl border-l border-gray-200 z-50 overflow-y-auto"
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Request Details</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedRequest(null)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-6">
            {/* Farmer Info */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3">Farmer Information</h4>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <User className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-900">{selectedRequest.farmerName}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Mail className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-600">{selectedRequest.email}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Phone className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-600">{selectedRequest.phone}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    Submitted: {new Date(selectedRequest.submittedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Document Info */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3">Document Information</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Type:</span>
                  <span className="text-sm font-medium text-gray-900">
                    {getDocumentTypeLabel(selectedRequest.documentType)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Status:</span>
                  {getStatusBadge(selectedRequest.status)}
                </div>
              </div>
            </div>

            {/* Document Preview */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3">Document</h4>
              <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                <div className="flex items-center space-x-3 mb-3">
                  <FileText className="h-8 w-8 text-blue-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {getDocumentTypeLabel(selectedRequest.documentType)}.pdf
                    </p>
                    <p className="text-xs text-gray-500">PDF Document</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    <Eye className="h-4 w-4 mr-2" />
                    View
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </div>
              </div>
            </div>

            {/* Actions */}
            {selectedRequest.status === 'pending_review' && (
              <div className="space-y-3">
                <Button
                  onClick={() => handleApprove(selectedRequest.id)}
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                >
                  <Check className="h-4 w-4 mr-2" />
                  Approve Farmer
                </Button>
                <Button
                  onClick={() => {
                    const reason = prompt('Please provide a reason for rejection:');
                    if (reason) {
                      handleReject(selectedRequest.id, reason);
                    }
                  }}
                  variant="outline"
                  className="w-full border-red-200 text-red-600 hover:bg-red-50"
                >
                  <X className="h-4 w-4 mr-2" />
                  Reject Farmer
                </Button>
              </div>
            )}

            {/* Review Info */}
            {selectedRequest.reviewedAt && (
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-3">Review Information</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Reviewed by:</span>
                    <span className="text-sm font-medium text-gray-900">
                      {selectedRequest.reviewedBy}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Reviewed at:</span>
                    <span className="text-sm font-medium text-gray-900">
                      {new Date(selectedRequest.reviewedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
        className="p-8"
      >
        {/* Search and Filter Controls */}
        <div className="flex items-center justify-end mb-8 space-x-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search requests..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
        </div>

        {/* Requests List */}
        <Card className="bg-white border border-gray-200 shadow-sm">
          <CardHeader className="border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">
                Requests List ({filteredRequests.length})
              </h3>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-200">
              {filteredRequests.map((farmer) => (
                <motion.div
                  key={farmer.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-6 hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
                  onClick={() => setSelectedRequest(farmer)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-gray-900">{farmer.name}</h4>
                        <p className="text-sm text-gray-600">{farmer.email}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {farmer.documents?.length || 0} documents •
                          Submitted {farmer.documents_submitted_at ? new Date(farmer.documents_submitted_at).toLocaleDateString() : 'N/A'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      {getStatusBadge(farmer.status)}
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
            
            {filteredRequests.length === 0 && (
              <div className="text-center py-12">
                <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No requests found</p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
      
      {/* Request Details Sidebar */}
      {renderRequestDetails()}
    </>
  );
};

export default UserRequestsContent;
