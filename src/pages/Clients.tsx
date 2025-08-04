import React from 'react';
import { useFirestore } from '../hooks/useFirestore';
import { User } from '../types/firebase';
import { orderBy } from 'firebase/firestore';
import { format, isBefore, addDays } from 'date-fns';
import { Users, Building, Mail, Calendar, AlertCircle } from 'lucide-react';

export default function Clients() {
  const { data: clients, loading, error } = useFirestore<User>(
    'users',
    [orderBy('createdAt', 'desc')]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Error loading clients: {error}</p>
      </div>
    );
  }

  const getNextRenewal = (user: User) => {
    if (!user.trademarks || user.trademarks.length === 0) return null;
    
    const upcoming = user.trademarks
      .filter(tm => isBefore(new Date(), tm.renewalDate))
      .sort((a, b) => new Date(a.renewalDate).getTime() - new Date(b.renewalDate).getTime());
    
    return upcoming.length > 0 ? upcoming[0] : null;
  };

  const isUrgent = (renewalDate: Date) => {
    const daysUntil = Math.ceil((renewalDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    return daysUntil <= 30;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Clients</h1>
          <p className="mt-2 text-gray-600">Manage your trademark clients and their portfolios</p>
        </div>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
          Add Client
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {clients.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <Users className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No clients</h3>
            <p className="mt-1 text-sm text-gray-500">Get started by adding your first client.</p>
          </div>
        ) : (
          clients.map((client) => {
            const nextRenewal = getNextRenewal(client);
            const trademarkCount = client.trademarks?.length || 0;
            
            return (
              <div key={client.id} className="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow">
                <div className="p-6">
                  <div className="flex items-center">
                    <div className="bg-blue-50 p-2 rounded-lg">
                      <Building className="h-6 w-6 text-blue-600" />
                    </div>
                    <div className="ml-4 flex-1">
                      <h3 className="text-lg font-medium text-gray-900">{client.name}</h3>
                      <p className="text-sm text-gray-500">{client.company}</p>
                    </div>
                  </div>
                  
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center text-sm text-gray-600">
                      <Mail className="h-4 w-4 mr-2" />
                      {client.email}
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">
                        {trademarkCount} trademark{trademarkCount !== 1 ? 's' : ''}
                      </span>
                      <span className="text-xs text-gray-500">
                        Added {format(client.createdAt, 'MMM yyyy')}
                      </span>
                    </div>
                    
                    {nextRenewal && (
                      <div className={`flex items-center justify-between p-3 rounded-lg ${
                        isUrgent(nextRenewal.renewalDate) ? 'bg-red-50' : 'bg-blue-50'
                      }`}>
                        <div className="flex items-center">
                          <Calendar className={`h-4 w-4 mr-2 ${
                            isUrgent(nextRenewal.renewalDate) ? 'text-red-600' : 'text-blue-600'
                          }`} />
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {nextRenewal.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              Renews {format(nextRenewal.renewalDate, 'MMM dd, yyyy')}
                            </p>
                          </div>
                        </div>
                        {isUrgent(nextRenewal.renewalDate) && (
                          <AlertCircle className="h-5 w-5 text-red-600" />
                        )}
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="bg-gray-50 px-6 py-3">
                  <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                    View Details →
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}