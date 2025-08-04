import React from 'react';
import { useFirestore } from '../hooks/useFirestore';
import { Mail as MailType } from '../types/firebase';
import { orderBy, limit } from 'firebase/firestore';
import { format } from 'date-fns';
import { Mail, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';

export default function SentEmails() {
  const { data: mails, loading, error } = useFirestore<MailType>(
    'mail',
    [orderBy('sent_at', 'desc'), limit(50)]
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
        <p className="text-red-600">Error loading emails: {error}</p>
      </div>
    );
  }

  const getStatusIcon = (state: string) => {
    switch (state.toLowerCase()) {
      case 'success': return CheckCircle;
      case 'error': return XCircle;
      case 'pending': return Clock;
      default: return AlertCircle;
    }
  };

  const getStatusColor = (state: string) => {
    switch (state.toLowerCase()) {
      case 'success': return 'text-green-600 bg-green-50';
      case 'error': return 'text-red-600 bg-red-50';
      case 'pending': return 'text-yellow-600 bg-yellow-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Sent Emails</h1>
        <p className="mt-2 text-gray-600">Track delivery status and performance of sent renewal reminders</p>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Recent Email Activity</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {mails.length === 0 ? (
            <div className="p-12 text-center">
              <Mail className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No emails sent</h3>
              <p className="mt-1 text-sm text-gray-500">Email activity will appear here once reminders are sent.</p>
            </div>
          ) : (
            mails.map((mail) => {
              const StatusIcon = getStatusIcon(mail.delivery.state);
              
              return (
                <div key={mail.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-start space-x-4">
                      <div className={`p-2 rounded-lg ${getStatusColor(mail.delivery.state).split(' ')[1]}`}>
                        <StatusIcon className={`h-6 w-6 ${getStatusColor(mail.delivery.state).split(' ')[0]}`} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-medium text-gray-900">
                          {mail.message.subject}
                        </h3>
                        <div className="mt-1 flex items-center space-x-4 text-sm text-gray-600">
                          <span>To: {mail.to}</span>
                          {mail.cc && mail.cc.length > 0 && (
                            <span>CC: {mail.cc.join(', ')}</span>
                          )}
                        </div>
                        <div className="mt-2 flex items-center space-x-6 text-sm text-gray-500">
                          <span>Sent: {format(mail.sent_at, 'MMM dd, yyyy HH:mm')}</span>
                          <span>Template: {mail.template_id}</span>
                          <span>User: {mail.user_id}</span>
                        </div>
                        {mail.delivery.error && (
                          <div className="mt-2 text-sm text-red-600">
                            Error: {mail.delivery.error}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end space-y-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(mail.delivery.state)}`}>
                        {mail.delivery.state}
                      </span>
                      <span className="text-xs text-gray-500">
                        {mail.delivery.attempts} attempt{mail.delivery.attempts !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                  
                  {mail.delivery.info && (
                    <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
                      {mail.delivery.info.accepted.length > 0 && (
                        <div>
                          <span className="font-medium text-green-600">Accepted:</span>
                          <p className="text-gray-600">{mail.delivery.info.accepted.join(', ')}</p>
                        </div>
                      )}
                      {mail.delivery.info.pending.length > 0 && (
                        <div>
                          <span className="font-medium text-yellow-600">Pending:</span>
                          <p className="text-gray-600">{mail.delivery.info.pending.join(', ')}</p>
                        </div>
                      )}
                      {mail.delivery.info.rejected.length > 0 && (
                        <div>
                          <span className="font-medium text-red-600">Rejected:</span>
                          <p className="text-gray-600">{mail.delivery.info.rejected.join(', ')}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}