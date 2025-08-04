import React from 'react';
import { Calendar, Mail, Users, TrendingUp } from 'lucide-react';
import { EmailSchedule, Mail as MailType, SentEmail, User } from '../../types/firebase';

interface StatsCardsProps {
  schedules: EmailSchedule[];
  sentEmails: SentEmail[];
  mails: MailType[];
  users: User[];
}

export default function StatsCards({ schedules, sentEmails, mails, users }: StatsCardsProps) {
  const stats = [
    {
      name: 'Active Schedules',
      value: schedules.length,
      icon: Calendar,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      change: '+12%',
      changeType: 'positive' as const
    },
    {
      name: 'Emails Sent Today',
      value: sentEmails.filter(email => {
        const today = new Date();
        const emailDate = new Date(email.sent_at);
        return emailDate.toDateString() === today.toDateString();
      }).length,
      icon: Mail,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      change: '+8%',
      changeType: 'positive' as const
    },
    {
      name: 'Total Clients',
      value: users.length,
      icon: Users,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      change: '+5%',
      changeType: 'positive' as const
    },
    {
      name: 'Success Rate',
      value: `${Math.round((mails.filter(mail => mail.delivery.state === 'SUCCESS').length / mails.length) * 100) || 0}%`,
      icon: TrendingUp,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      change: '+2%',
      changeType: 'positive' as const
    }
  ];

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.name}
          className="relative bg-white pt-5 px-4 pb-12 sm:pt-6 sm:px-6 shadow rounded-lg overflow-hidden transition-transform duration-200 hover:scale-105"
        >
          <dt>
            <div className={`absolute ${stat.bgColor} rounded-md p-3`}>
              <stat.icon className={`h-6 w-6 ${stat.color}`} aria-hidden="true" />
            </div>
            <p className="ml-16 text-sm font-medium text-gray-500 truncate">
              {stat.name}
            </p>
          </dt>
          <dd className="ml-16 pb-6 flex items-baseline sm:pb-7">
            <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
            <p className={`ml-2 flex items-baseline text-sm font-semibold ${
              stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
            }`}>
              {stat.change}
            </p>
          </dd>
        </div>
      ))}
    </div>
  );
}