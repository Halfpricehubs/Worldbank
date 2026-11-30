// Mock data for the admin portal

export interface AdminApplication {
  id: string;
  applicantName: string;
  email: string;
  phone: string;
  accountType: string;
  appliedAt: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  address: string;
  ssn: string;
}

export interface AdminMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  receivedAt: string;
  read: boolean;
}

export interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  accountNumber: string;
  accountType: string;
  balance: number;
  status: 'Active' | 'Suspended' | 'Closed';
  joinedAt: string;
  transactions: AdminTransaction[];
}

export interface AdminTransaction {
  id: string;
  description: string;
  amount: number;
  date: string;
  type: 'credit' | 'debit';
  category: string;
}

export const mockApplications: AdminApplication[] = [
  {
    id: 'BOW-MVZM164B',
    applicantName: 'James Okafor',
    email: 'james.okafor@email.com',
    phone: '+1 (555) 234-5678',
    accountType: 'Personal Checking',
    appliedAt: '2026-11-01T09:15:00Z',
    status: 'Pending',
    address: '14 Elm Street, Lagos, Nigeria',
    ssn: '***-**-4521',
  },
  {
    id: 'BOW-XKRT291C',
    applicantName: 'Amara Diallo',
    email: 'amara.diallo@email.com',
    phone: '+1 (555) 876-5432',
    accountType: 'High-Yield Savings',
    appliedAt: '2026-10-30T14:22:00Z',
    status: 'Approved',
    address: '7 Victoria Island, Abuja, Nigeria',
    ssn: '***-**-7834',
  },
  {
    id: 'BOW-PLQN847D',
    applicantName: 'Chen Wei',
    email: 'chen.wei@email.com',
    phone: '+1 (555) 345-6789',
    accountType: 'Business Checking',
    appliedAt: '2026-10-28T11:05:00Z',
    status: 'Approved',
    address: '22 Commerce Drive, Houston, TX',
    ssn: '***-**-2290',
  },
  {
    id: 'BOW-YRBT502E',
    applicantName: 'Sofia Reyes',
    email: 'sofia.reyes@email.com',
    phone: '+1 (555) 654-3210',
    accountType: 'Personal Checking',
    appliedAt: '2026-10-27T16:40:00Z',
    status: 'Rejected',
    address: '88 Maple Ave, Miami, FL',
    ssn: '***-**-6612',
  },
  {
    id: 'BOW-NWKM319F',
    applicantName: 'David Mensah',
    email: 'david.mensah@email.com',
    phone: '+1 (555) 789-0123',
    accountType: 'High-Yield Savings',
    appliedAt: '2026-10-25T08:30:00Z',
    status: 'Pending',
    address: '5 Accra Road, Kumasi, Ghana',
    ssn: '***-**-9901',
  },
  {
    id: 'BOW-HZQP773G',
    applicantName: 'Fatima Al-Hassan',
    email: 'fatima.alhassan@email.com',
    phone: '+1 (555) 321-0987',
    accountType: 'Business Savings',
    appliedAt: '2026-10-22T13:55:00Z',
    status: 'Approved',
    address: '31 King Fahd Road, Riyadh, SA',
    ssn: '***-**-3347',
  },
];

export const mockMessages: AdminMessage[] = [
  {
    id: 'MSG-001',
    name: 'Robert Adeyemi',
    email: 'robert.adeyemi@email.com',
    subject: 'Question about international wire transfers',
    message:
      'Hello, I would like to know more about your international wire transfer fees and processing times. I need to send money to the UK regularly and want to understand the costs involved. Could you please provide a breakdown of fees for transfers under $1,000 and over $5,000? Thank you.',
    receivedAt: '2026-11-02T07:45:00Z',
    read: false,
  },
  {
    id: 'MSG-002',
    name: 'Priya Sharma',
    email: 'priya.sharma@email.com',
    subject: 'Account opening requirements',
    message:
      'I am interested in opening a business checking account for my new LLC. What documents do I need to provide? I have my EIN, articles of incorporation, and a government-issued ID. Is there a minimum deposit required to open the account?',
    receivedAt: '2026-11-01T15:20:00Z',
    read: true,
  },
  {
    id: 'MSG-003',
    name: 'Emmanuel Nwosu',
    email: 'e.nwosu@email.com',
    subject: 'Loan application status inquiry',
    message:
      'I submitted a personal loan application two weeks ago (reference: BOW-LOAN-2026-0891) and have not received any update. Could you please check the status and let me know if any additional documents are needed? I am looking to use the funds for home renovation.',
    receivedAt: '2026-11-01T10:10:00Z',
    read: false,
  },
  {
    id: 'MSG-004',
    name: 'Linda Osei',
    email: 'linda.osei@email.com',
    subject: 'Debit card replacement request',
    message:
      'My debit card was damaged and I need a replacement. My account number ends in 4821. Please advise on the process and how long it will take to receive the new card. I am currently traveling and need access to my funds urgently.',
    receivedAt: '2026-10-31T18:35:00Z',
    read: true,
  },
  {
    id: 'MSG-005',
    name: 'Marcus Johnson',
    email: 'marcus.j@email.com',
    subject: 'Savings account interest rate inquiry',
    message:
      'I saw your advertisement for the High-Yield Savings account offering 4.75% APY. I currently have a savings account with another bank at 3.2% APY. Can you confirm this rate is guaranteed for at least 12 months? Also, is there a maximum balance limit for this rate?',
    receivedAt: '2026-10-30T09:00:00Z',
    read: true,
  },
];

export const mockCustomers: AdminCustomer[] = [
  {
    id: 'CUST-001',
    name: 'Alexandra Chen',
    email: 'alex.chen@email.com',
    phone: '+1 (555) 100-2000',
    accountNumber: '****4821',
    accountType: 'Primary Checking',
    balance: 24381.50,
    status: 'Active',
    joinedAt: '2024-03-15T00:00:00Z',
    transactions: [
      { id: 'T1', description: 'Direct Deposit — Employer', amount: 4200.00, date: '2026-11-01', type: 'credit', category: 'Income' },
      { id: 'T2', description: 'Rent Payment', amount: -1800.00, date: '2026-10-31', type: 'debit', category: 'Housing' },
      { id: 'T3', description: 'Grocery Store', amount: -127.45, date: '2026-10-30', type: 'debit', category: 'Food' },
      { id: 'T4', description: 'Netflix Subscription', amount: -15.99, date: '2026-10-29', type: 'debit', category: 'Entertainment' },
      { id: 'T5', description: 'Freelance Payment', amount: 850.00, date: '2026-10-28', type: 'credit', category: 'Income' },
    ],
  },
  {
    id: 'CUST-002',
    name: 'Marcus Williams',
    email: 'marcus.w@email.com',
    phone: '+1 (555) 200-3000',
    accountNumber: '****7293',
    accountType: 'High-Yield Savings',
    balance: 58920.00,
    status: 'Active',
    joinedAt: '2023-07-22T00:00:00Z',
    transactions: [
      { id: 'T6', description: 'Interest Credit', amount: 233.17, date: '2026-11-01', type: 'credit', category: 'Interest' },
      { id: 'T7', description: 'Transfer from Checking', amount: 2000.00, date: '2026-10-25', type: 'credit', category: 'Transfer' },
      { id: 'T8', description: 'Transfer to Checking', amount: -500.00, date: '2026-10-10', type: 'debit', category: 'Transfer' },
    ],
  },
  {
    id: 'CUST-003',
    name: 'Amara Diallo',
    email: 'amara.diallo@email.com',
    phone: '+1 (555) 876-5432',
    accountNumber: '****3301',
    accountType: 'High-Yield Savings',
    balance: 12450.75,
    status: 'Active',
    joinedAt: '2026-10-30T00:00:00Z',
    transactions: [
      { id: 'T9', description: 'Initial Deposit', amount: 12000.00, date: '2026-10-30', type: 'credit', category: 'Deposit' },
      { id: 'T10', description: 'Interest Credit', amount: 450.75, date: '2026-11-01', type: 'credit', category: 'Interest' },
    ],
  },
  {
    id: 'CUST-004',
    name: 'Chen Wei',
    email: 'chen.wei@email.com',
    phone: '+1 (555) 345-6789',
    accountNumber: '****8812',
    accountType: 'Business Checking',
    balance: 87650.00,
    status: 'Active',
    joinedAt: '2026-10-28T00:00:00Z',
    transactions: [
      { id: 'T11', description: 'Client Payment — Invoice #1042', amount: 15000.00, date: '2026-11-01', type: 'credit', category: 'Income' },
      { id: 'T12', description: 'Office Supplies', amount: -342.80, date: '2026-10-31', type: 'debit', category: 'Business' },
      { id: 'T13', description: 'Payroll — Staff', amount: -8500.00, date: '2026-10-30', type: 'debit', category: 'Payroll' },
    ],
  },
  {
    id: 'CUST-005',
    name: 'Fatima Al-Hassan',
    email: 'fatima.alhassan@email.com',
    phone: '+1 (555) 321-0987',
    accountNumber: '****5590',
    accountType: 'Business Savings',
    balance: 145200.00,
    status: 'Active',
    joinedAt: '2026-10-22T00:00:00Z',
    transactions: [
      { id: 'T14', description: 'Initial Deposit', amount: 140000.00, date: '2026-10-22', type: 'credit', category: 'Deposit' },
      { id: 'T15', description: 'Interest Credit', amount: 5200.00, date: '2026-11-01', type: 'credit', category: 'Interest' },
    ],
  },
  {
    id: 'CUST-006',
    name: 'Sofia Reyes',
    email: 'sofia.reyes@email.com',
    phone: '+1 (555) 654-3210',
    accountNumber: '****2247',
    accountType: 'Personal Checking',
    balance: 3210.50,
    status: 'Suspended',
    joinedAt: '2025-01-10T00:00:00Z',
    transactions: [
      { id: 'T16', description: 'Direct Deposit', amount: 2800.00, date: '2026-10-15', type: 'credit', category: 'Income' },
      { id: 'T17', description: 'ATM Withdrawal', amount: -200.00, date: '2026-10-14', type: 'debit', category: 'Cash' },
    ],
  },
];

export const adminStats = {
  totalCustomers: mockCustomers.length,
  totalApplications: mockApplications.length,
  pendingApplications: mockApplications.filter((a) => a.status === 'Pending').length,
  totalMessages: mockMessages.length,
  unreadMessages: mockMessages.filter((m) => !m.read).length,
  totalDeposits: mockCustomers.reduce((sum, c) => sum + c.balance, 0),
};
