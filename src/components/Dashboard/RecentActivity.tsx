import React from 'react';
import { Mail as MailType, SentEmail } from '../../types/firebase';
import { format } from 'date-fns';
import { Mail, Clock, CheckCircle, XCircle } from 'lucide-react';

interface RecentActivityProps {
  sentEmails: SentEmail[];
  mails: MailType[];
}

export default function RecentActivity({ sentEmails, mails }: RecentActivityProps) {
  const activities = [
    ...sentEmails.slice(0, 5).map(email => ({
      id: email.id,
      type: 'email_sent',
      message: `Renewal reminder sent to ${email.user_id}`,
      time: email.sent_at,
      status: 'sent'
    })),
    ...mails.slice(0, 3).map(mail => ({
      id: mail.id,
      type: 'delivery_update',
      message: `Email delivery ${mail.delivery.state.toLowerCase()} for ${mail.to}`,
      time: mail.sent_at,
      status: mail.delivery.state.toLowerCase()
    }))
  ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 8);

  const getIcon = (type: string, status: string) => {
    if (type === 'email_sent') return Mail;
    if (status === 'success') return CheckCircle;
    if (status === 'error') return XCircle;
    return Clock;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-green-600';
      case 'error': return 'text-red-600';
      case 'sent': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
      </div>
      <div className="p-6">
        <div className="flow-root">
          <ul className="-mb-8">
            {activities.map((activity, activityIdx) => {
              const Icon = getIcon(activity.type, activity.status);
              return (
                <li key={activity.id}>
                  <div className="relative pb-8">
                    {activityIdx !== activities.length - 1 ? (
                      <span
                        className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                        aria-hidden="true"
                      />
                    ) : null}
                    <div className="relative flex space-x-3">
                      <div>
                        <span className={`h-8 w-8 rounded-full bg-gray-50 flex items-center justify-center ring-8 ring-white`}>
                          <Icon className={`h-4 w-4 ${getStatusColor(activity.status)}`} />
                        </span>
                      </div>
                      <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                        <div>
                          <p className="text-sm text-gray-900">{activity.message}</p>
                        </div>
                        <div className="text-right text-sm whitespace-nowrap text-gray-500">
                          {format(new Date(activity.time), 'MMM d, HH:mm')}
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}