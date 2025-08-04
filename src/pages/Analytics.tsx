import React from 'react';
import { useFirestore } from '../hooks/useFirestore';
import { Mail as MailType, SentEmail, User } from '../types/firebase';
import { orderBy } from 'firebase/firestore';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { format, subDays, eachDayOfInterval } from 'date-fns';
import { TrendingUp, Mail, Users, AlertCircle } from 'lucide-react';

export default function Analytics() {
  const { data: mails, loading: mailsLoading } = useFirestore<MailType>(
    'mail',
    [orderBy('sent_at', 'desc')]
  );

  const { data: sentEmails, loading: emailsLoading } = useFirestore<SentEmail>(
    'sent_emails',
    [orderBy('sent_at', 'desc')]
  );

  const { data: users, loading: usersLoading } = useFirestore<User>(
    'users',
    [orderBy('createdAt', 'desc')]
  );

  const loading = mailsLoading || emailsLoading || usersLoading;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Generate last 30 days data
  const last30Days = eachDayOfInterval({
    start: subDays(new Date(), 29),
    end: new Date()
  });

  const emailTrends = last30Days.map(date => {
    const dayEmails = sentEmails.filter(email => 
      format(email.sent_at, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
    );
    
    return {
      date: format(date, 'MMM dd'),
      emails: dayEmails.length,
      delivered: mails.filter(mail => 
        format(mail.sent_at, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd') &&
        mail.delivery.state === 'SUCCESS'
      ).length
    };
  });

  const successRate = mails.length > 0 
    ? Math.round((mails.filter(mail => mail.delivery.state === 'SUCCESS').length / mails.length) * 100)
    : 0;

  const totalRenewals = users.reduce((acc, user) => acc + (user.trademarks?.length || 0), 0);

  const upcomingRenewals = users
    .flatMap(user => user.trademarks || [])
    .filter(tm => new Date(tm.renewalDate) > new Date() && new Date(tm.renewalDate) < subDays(new Date(), -90))
    .length;

  const stats = [
    {
      name: 'Total Emails Sent',
      value: sentEmails.length,
      icon: Mail,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      name: 'Success Rate',
      value: `${successRate}%`,
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      name: 'Total Clients',
      value: users.length,
      icon: Users,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      name: 'Upcoming Renewals',
      value: upcomingRenewals,
      icon: AlertCircle,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
        <p className="mt-2 text-gray-600">Track performance and insights for your renewal management system</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`${stat.bgColor} rounded-md p-3`}>
                    <stat.icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      {stat.name}
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stat.value}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Email Trends (Last 30 Days)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={emailTrends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="emails" stroke="#3b82f6" strokeWidth={2} />
              <Line type="monotone" dataKey="delivered" stroke="#10b981" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Delivery Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={[
              { status: 'Success', count: mails.filter(m => m.delivery.state === 'SUCCESS').length },
              { status: 'Error', count: mails.filter(m => m.delivery.state === 'ERROR').length },
              { status: 'Pending', count: mails.filter(m => m.delivery.state === 'PENDING').length }
            ]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="status" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Additional Metrics */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Performance Metrics</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">{totalRenewals}</div>
            <div className="text-sm text-gray-500">Total Trademarks</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">
              {mails.length > 0 ? Math.round(mails.filter(m => m.delivery.state === 'SUCCESS').length / mails.length * 100) : 0}%
            </div>
            <div className="text-sm text-gray-500">Delivery Success Rate</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600">
              {mails.reduce((acc, mail) => acc + mail.delivery.attempts, 0)}
            </div>
            <div className="text-sm text-gray-500">Total Delivery Attempts</div>
          </div>
        </div>
      </div>
    </div>
  );
}