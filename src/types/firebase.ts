export interface EmailSchedule {
  id: string;
  createdAt: Date;
  sendPreview: boolean;
  sendTime: string;
  templateId: string;
  templateName: string;
  usersTarget: string;
}

export interface MailDelivery {
  attempts: number;
  endTime: Date;
  error: string | null;
  info: {
    accepted: string[];
    pending: string[];
    rejected: string[];
    messageId: string;
    response: string;
  };
  leaseExpireTime: Date | null;
  startTime: Date;
  state: string;
}

export interface Mail {
  id: string;
  cc: string[];
  delivery: MailDelivery;
  message: {
    html: string;
    subject: string;
  };
  sent_at: Date;
  template_id: string;
  to: string;
  user_id: string;
}

export interface SentEmail {
  id: string;
  renewal_date: Date;
  send_time: string;
  sent_at: Date;
  template_id: string;
  user_id: string;
}

export interface Template {
  id: string;
  name: string;
  subject: string;
  content: string;
  type: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  name: string;
  email: string;
  company: string;
  trademarks: TrademarkInfo[];
  createdAt: Date;
  updatedAt: Date;
}

export interface TrademarkInfo {
  id: string;
  name: string;
  registrationNumber: string;
  renewalDate: Date;
  status: 'active' | 'pending' | 'expired';
  class: string;
}