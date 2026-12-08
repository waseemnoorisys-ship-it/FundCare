import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Public & Donor Pages (Real Data)
import { PublicLandingPage } from './pages/public/LandingPage';
import { PublicCampaignPage } from './pages/public/PublicCampaignPage';
import { DonorDashboardPage } from './pages/donor/DonorDashboard';
import { DonorLoginPage } from './pages/donor/DonorLogin';
import { AboutUsPage } from './pages/public/AboutUsPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { PrivacyPolicyPage } from './pages/public/PrivacyPolicyPage';
import { TermsOfServicePage } from './pages/public/TermsOfServicePage';
import { ContactPage } from './pages/public/ContactPage';

// Patient App Pages (Real Data)
import { WelcomePage } from './pages/patient/Welcome';
import { LoginPhonePage } from './pages/patient/LoginPhone';
import { VerifyOtpPage } from './pages/patient/VerifyOtp';
import { AboutYouPage } from './pages/patient/AboutYou';
import { PatientHomePage } from './pages/patient/Home';
import { Step1WhoNeedsHelp } from './pages/patient/wizard/Step1WhoNeedsHelp';
import { Step2AddPapers } from './pages/patient/wizard/Step2AddPapers';
import { Step3YourStory } from './pages/patient/wizard/Step3YourStory';
import { Step4CheckSend } from './pages/patient/wizard/Step4CheckSend';
import { SubmissionSuccessPage } from './pages/patient/wizard/SubmissionSuccess';
import { LiveCampaignPage } from './pages/patient/LiveCampaign';
import { GoalReachedPage } from './pages/patient/GoalReached';
import { PatientMePage } from './pages/patient/Me';

// Admin Portal Pages & Layouts
import { AdminRoute } from './components/admin/AdminRoute';
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminCampaignsPage } from './pages/admin/AdminCampaignsPage';
import { AdminPayoutsPage } from './pages/admin/AdminPayoutsPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminAuditLogsPage } from './pages/admin/AdminAuditLogsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Portal (Discovery & Search & Trust Pages) */}
          <Route path="/" element={<PublicLandingPage />} />
          <Route path="/about" element={<AboutUsPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsOfServicePage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/campaigns/:slug" element={<PublicCampaignPage />} />
          <Route path="/donor/login" element={<DonorLoginPage />} />
          <Route path="/donor/dashboard" element={<DonorDashboardPage />} />

          {/* Patient Onboarding & Authentication */}
          <Route path="/patient/welcome" element={<WelcomePage />} />
          <Route path="/patient/login" element={<LoginPhonePage />} />
          <Route path="/patient/verify" element={<VerifyOtpPage />} />
          <Route path="/patient/about-you" element={<AboutYouPage />} />

          {/* Patient Home State Tracker (Real Data) */}
          <Route path="/patient/home" element={<PatientHomePage />} />

          {/* 4-Step Campaign Wizard */}
          <Route path="/patient/wizard/step-1" element={<Step1WhoNeedsHelp />} />
          <Route path="/patient/wizard/step-2" element={<Step2AddPapers />} />
          <Route path="/patient/wizard/step-3" element={<Step3YourStory />} />
          <Route path="/patient/wizard/step-4" element={<Step4CheckSend />} />
          <Route path="/patient/wizard/success" element={<SubmissionSuccessPage />} />

          {/* Patient Live Dashboard, Goal Reached, and Me */}
          <Route path="/patient/live" element={<LiveCampaignPage />} />
          <Route path="/patient/goal-reached" element={<GoalReachedPage />} />
          <Route path="/patient/me" element={<PatientMePage />} />

          {/* Admin Management Portal */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route
            path="/admin/dashboard"
            element={
              <AdminRoute>
                <AdminLayout>
                  <AdminDashboardPage />
                </AdminLayout>
              </AdminRoute>
            }
          />
          <Route
            path="/admin/campaigns"
            element={
              <AdminRoute>
                <AdminLayout>
                  <AdminCampaignsPage />
                </AdminLayout>
              </AdminRoute>
            }
          />
          <Route
            path="/admin/payouts"
            element={
              <AdminRoute>
                <AdminLayout>
                  <AdminPayoutsPage />
                </AdminLayout>
              </AdminRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <AdminRoute>
                <AdminLayout>
                  <AdminUsersPage />
                </AdminLayout>
              </AdminRoute>
            }
          />
          <Route
            path="/admin/audit-logs"
            element={
              <AdminRoute>
                <AdminLayout>
                  <AdminAuditLogsPage />
                </AdminLayout>
              </AdminRoute>
            }
          />

          {/* 404 Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
