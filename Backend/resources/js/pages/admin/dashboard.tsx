import { Head } from '@inertiajs/react';
import { PageProps } from '@/types';

interface AdminDashboardProps extends PageProps {
    stats: {
        total_farmers: number;
        active_farmers: number;
        pending_farmers: number;
    };
}

export default function AdminDashboard({ stats }: AdminDashboardProps) {
    return (
        <>
            <Head title="Admin Dashboard" />
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="bg-blue-50 p-4 rounded-lg">
                                    <h3 className="text-lg font-semibold text-blue-800">Total Farmers</h3>
                                    <p className="text-3xl font-bold text-blue-600">{stats.total_farmers}</p>
                                </div>
                                <div className="bg-green-50 p-4 rounded-lg">
                                    <h3 className="text-lg font-semibold text-green-800">Active Farmers</h3>
                                    <p className="text-3xl font-bold text-green-600">{stats.active_farmers}</p>
                                </div>
                                <div className="bg-yellow-50 p-4 rounded-lg">
                                    <h3 className="text-lg font-semibold text-yellow-800">Pending Farmers</h3>
                                    <p className="text-3xl font-bold text-yellow-600">{stats.pending_farmers}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
