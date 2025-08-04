import React from 'react';
import { useFirestore } from '../hooks/useFirestore';
import { EmailSchedule, Mail, SentEmail, User } from '../types/firebase';
import { orderBy, limit, where } from 'firebase/firestore';
import StatsCards from '../components/Dashboard/StatsCards';
import RecentActivity from '../components/Dashboard/RecentActivity';
import UpcomingRenewals from '../components/Dashboard/UpcomingRenewals';
import EmailPerformance from '../components/Dashboard/EmailPerformance';

export default function Dashboard() {
  const { data: emailSchedules, loading: schedulesLoading } = useFirestore<EmailSchedule>(
    'email_schedules',
    [orderBy('createdAt', 'desc'), limit(10)]
  );

  const { data: sentEmails, loading: emailsLoading } = useFirestore<SentEmail>(
    'sent_emails',
    [orderBy('sent_at', 'desc'), limit(10)]
  );

  const { data: mails, loading: mailsLoading } = useFirestore<Mail>(
    'mail',
    [orderBy('sent_at', 'desc'), limit(10)]
  );

  const { data: users, loading: usersLoading } = useFirestore<User>(
    'users',
    [orderBy('createdAt', 'desc')]
  );

  const loading = schedulesLoading || emailsLoading || mailsLoading || usersLoading;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Monitor your trademark renewal management system
        </p>
      </div>

      <StatsCards
        schedules={emailSchedules}
        sentEmails={sentEmails}
        mails={mails}
        users={users}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentActivity sentEmails={sentEmails} mails={mails} />
        <UpcomingRenewals users={users} />
      </div>

      <EmailPerformance mails={mails} />
    </div>
  );
}