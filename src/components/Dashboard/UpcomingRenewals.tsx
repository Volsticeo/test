import React from 'react';
import { User } from '../../types/firebase';
import { format, addDays, isBefore, isAfter } from 'date-fns';
import { AlertCircle, Calendar } from 'lucide-react';

interface UpcomingRenewalsProps {
  users: User[];
}

export default function UpcomingRenewals({ users }: UpcomingRenewalsProps) {
  const upcomingRenewals = users
    .flatMap(user => 
      user.trademarks?.map(trademark => ({
        ...trademark,
        userName: user.name,
        userEmail: user.email,
        company: user.company
      })) || []
    )
    .filter(trademark => {
      const now = new Date();
      const threeMonthsFromNow = addDays(now, 90);
      return isAfter(trademark.renewalDate, now) && isBefore(trademark.renewalDate, threeMonthsFromNow);
    })
    .sort((a, b) => new Date(a.renewalDate).getTime() - new Date(b.renewalDate).getTime())
    .slice(0, 10);

  const getUrgencyColor = (renewalDate: Date) => {
    const now = new Date();
    const daysUntilRenewal = Math.ceil((renewalDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilRenewal <= 30) return 'text-red-600 bg-red-50';
    if (daysUntilRenewal <= 60) return 'text-orange-600 bg-orange-50';
    return 'text-blue-600 bg-blue-50';
  };

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-medium text-gray-900 flex items-center">
          <Calendar className="h-5 w-5 mr-2" />
          Upcoming Renewals
        </h3>
      </div>
      <div className="p-6">
        <div className="space-y-4">
          {upcomingRenewals.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No upcoming renewals in the next 3 months</p>
          ) : (
            upcomingRenewals.map((renewal) => {
              const daysUntilRenewal = Math.ceil(
                (new Date(renewal.renewalDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
              );
              
              return (
                <div key={renewal.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center space-x-3">
                    <AlertCircle className={`h-5 w-5 ${getUrgencyColor(renewal.renewalDate).split(' ')[0]}`} />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{renewal.name}</p>
                      <p className="text-sm text-gray-500">{renewal.userName} - {renewal.company}</p>
                      <p className="text-xs text-gray-400">Class {renewal.class} • #{renewal.registrationNumber}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getUrgencyColor(renewal.renewalDate)}`}>
                      {daysUntilRenewal} days
                    </span>
                    <p className="text-xs text-gray-500 mt-1">
                      {format(new Date(renewal.renewalDate), 'MMM dd, yyyy')}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}