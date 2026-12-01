import { RouteObject } from 'react-router';
import { lazy } from 'react';
import AdminPage from './pages/admin/index';
import AdminSetupPage from './pages/admin/setup';
import AdminLoginPage from './pages/admin/login';
import AdminApplicationsPage from './pages/admin/applications';
import AdminMessagesPage from './pages/admin/messages';
import AdminCustomersPage from './pages/admin/customers';
import AdminEmailPage from './pages/admin/email';
import AdminTransfersPage from './pages/admin/transfers';
import DashboardAccountsPage from './pages/dashboard/accounts';
import DashboardTransfersPage from './pages/dashboard/transfers';
import DashboardStatementsPage from './pages/dashboard/statements';
import DashboardSavingsPage from './pages/dashboard/savings';
import DashboardSettingsPage from './pages/dashboard/settings';
import DashboardBillsPage from './pages/dashboard/bills';
import HomePage from './pages/index';
import PersonalBankingPage from './pages/personal-banking';
import BusinessBankingPage from './pages/business-banking';
import CheckingAccountsPage from './pages/checking-accounts';
import SavingsAccountsPage from './pages/savings-accounts';
import DebitCardsPage from './pages/debit-cards';
import MoneyTransfersPage from './pages/money-transfers';
import LoansPage from './pages/loans';
import AboutPage from './pages/about';
import ContactPage from './pages/contact';
import LoginPage from './pages/login';
import OpenAccountPage from './pages/open-account';
import DashboardPage from './pages/dashboard';
// Eager import so renderToString doesn't hit a Suspense boundary on 404 routes
// and abort to client rendering. The prod 404 page is tiny; the dev-tools
// variant stays lazy because it pulls in dev-only code we don't want in
// production bundles.
import ProdNotFoundPage from './pages/_404';

const NotFoundPage = ProdNotFoundPage;

export const routes: RouteObject[] = [
  { path: '/', element: <HomePage /> },
  { path: '/personal-banking', element: <PersonalBankingPage /> },
  { path: '/business-banking', element: <BusinessBankingPage /> },
  { path: '/checking-accounts', element: <CheckingAccountsPage /> },
  { path: '/savings-accounts', element: <SavingsAccountsPage /> },
  { path: '/debit-cards', element: <DebitCardsPage /> },
  { path: '/money-transfers', element: <MoneyTransfersPage /> },
  { path: '/loans', element: <LoansPage /> },
  { path: '/about', element: <AboutPage /> },
  { path: '/contact', element: <ContactPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/sign-in', element: <LoginPage /> },
  { path: '/open-account', element: <OpenAccountPage /> },
  { path: '/dashboard', element: <DashboardPage /> },
  { path: '/dashboard/accounts', element: <DashboardAccountsPage /> },
  { path: '/dashboard/transfers', element: <DashboardTransfersPage /> },
  { path: '/dashboard/statements', element: <DashboardStatementsPage /> },
  { path: '/dashboard/savings', element: <DashboardSavingsPage /> },
  { path: '/dashboard/settings', element: <DashboardSettingsPage /> },
  { path: '/dashboard/bills', element: <DashboardBillsPage /> },
  { path: '/admin', element: <AdminPage /> },
  { path: '/admin/setup', element: <AdminSetupPage /> },
  { path: '/admin/login', element: <AdminLoginPage /> },
  { path: '/admin/applications', element: <AdminApplicationsPage /> },
  { path: '/admin/messages', element: <AdminMessagesPage /> },
  { path: '/admin/customers', element: <AdminCustomersPage /> },
  { path: '/admin/email', element: <AdminEmailPage /> },
  { path: '/admin/transfers', element: <AdminTransfersPage /> },
  {
    id: 'airo-not-found',
    path: '*',
    element: <NotFoundPage />,
  },
];

// Types for type-safe navigation
export type Path = '/' | '/dashboard' | '/personal-banking' | '/business-banking' | '/checking-accounts' | '/savings-accounts' | '/debit-cards' | '/money-transfers' | '/loans' | '/about' | '/contact' | '/login' | '/open-account';

export type Params = Record<string, string | undefined>;
