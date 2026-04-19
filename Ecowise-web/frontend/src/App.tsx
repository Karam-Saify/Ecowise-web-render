import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { NotFoundPage } from "./pages/NotFoundPage";
import { LandingPage } from "./pages/LandingPage";
import { HowItWorksPage } from "./pages/HowItWorksPage";
import { RoleOverviewPage } from "./pages/RoleOverviewPage";
import { AboutTrustPage } from "./pages/AboutTrustPage";
import { ContactDemoPage } from "./pages/ContactDemoPage";
import { VerificationReviewPage } from "./pages/VerificationReviewPage";
import { FirstTimeSetupPage } from "./pages/FirstTimeSetupPage";
import { DashboardPage } from "./pages/DashboardPage";
import { NotificationsPage } from "./pages/NotificationsPage";
import { ActivityFeedPage } from "./pages/ActivityFeedPage";
import { GlobalSearchPage } from "./pages/GlobalSearchPage";
import { ProfileSettingsPage } from "./pages/ProfileSettingsPage";
import { GovernmentProjectsPage } from "./pages/GovernmentProjectsPage";
import { ImpactReportingPage } from "./pages/ImpactReportingPage";
import { GovernmentProposalDetailPage } from "./pages/GovernmentProposalDetailPage";
import { GovernmentIssueComposerPage } from "./pages/GovernmentIssueComposerPage";
import { GovernmentProposalComparePage } from "./pages/GovernmentProposalComparePage";
import { OrganizationDiscoveryPage } from "./pages/OrganizationDiscoveryPage";
import { ProposalBuilderPage } from "./pages/ProposalBuilderPage";
import { OrganizationProposalsPage } from "./pages/OrganizationProposalsPage";
import { OrganizationProfilePage } from "./pages/OrganizationProfilePage";
import { IndividualDiscoveryPage } from "./pages/IndividualDiscoveryPage";
import { IndividualProfilePage } from "./pages/IndividualProfilePage";
import { ProjectDetailPage } from "./pages/ProjectDetailPage";
import { ProjectMilestonesPage } from "./pages/ProjectMilestonesPage";
import { MatchingOverviewPage } from "./pages/MatchingOverviewPage";
import { ProjectReadinessPage } from "./pages/ProjectReadinessPage";
import { EcosystemAnalyticsPage } from "./pages/EcosystemAnalyticsPage";
import { EntityDetailPage } from "./pages/EntityDetailPage";
import { LoginPage } from "./pages/LoginPage";
import { SignupHubPage } from "./pages/SignupHubPage";
import { IndividualSignupPage } from "./pages/IndividualSignupPage";
import { OrganizationSignupPage } from "./pages/OrganizationSignupPage";
import { GovernmentSignupPage } from "./pages/GovernmentSignupPage";
import { IssuesPage } from "./pages/IssuesPage";
import { IssueDetailPage } from "./pages/IssueDetailPage";
import { OrgWinsPage } from "./pages/OrgWinsPage";
import { IndividualUpvotesPage } from "./pages/IndividualUpvotesPage";
import { IndividualContributingPage } from "./pages/IndividualContributingPage";
import { MessagingPage } from "./pages/MessagingPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { PreviewEntryPage } from "./pages/PreviewEntryPage";
import {
  PlatformBlueprintCategoryPage,
  PlatformBlueprintDetailPage,
  PlatformBlueprintHubPage
} from "./pages/PlatformBlueprintPages";
import { AuthProvider } from "./auth/AuthContext";
import { ProtectedRoute } from "./auth/ProtectedRoute";

function AppRoutes() {
  const { pathname } = useLocation();
  const hideNav =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/issues") ||
    pathname.startsWith("/government") ||
    pathname.startsWith("/organization") ||
    pathname.startsWith("/individual") ||
    pathname.startsWith("/projects") ||
    pathname.startsWith("/intelligence") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/messaging") ||
    pathname.startsWith("/notifications") ||
    pathname.startsWith("/activity") ||
    pathname.startsWith("/search") ||
    pathname.startsWith("/settings") ||
    pathname === "/login" ||
    pathname.startsWith("/signup");

  return (
    <>
      <a href="#main-content" className="skip-to-content">Skip to main content</a>
      {!hideNav && <Navbar />}
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/roles" element={<RoleOverviewPage />} />
        <Route path="/about" element={<AboutTrustPage />} />
        <Route path="/contact" element={<ContactDemoPage />} />
        <Route path="/verification" element={<VerificationReviewPage />} />
        <Route path="/setup" element={<FirstTimeSetupPage />} />
        <Route path="/platform" element={<PlatformBlueprintHubPage />} />
        <Route path="/platform/category/:categoryId" element={<PlatformBlueprintCategoryPage />} />
        <Route path="/platform/page/:pageId" element={<PlatformBlueprintDetailPage />} />
        <Route path="/preview" element={<PreviewEntryPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupHubPage />} />
        <Route path="/signup/individual" element={<IndividualSignupPage />} />
        <Route path="/signup/organization" element={<OrganizationSignupPage />} />
        <Route path="/signup/government" element={<GovernmentSignupPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/projects/:projectId" element={<ProjectDetailPage />} />
          <Route path="/projects/:projectId/milestones" element={<ProjectMilestonesPage />} />
          <Route path="/intelligence/matching" element={<MatchingOverviewPage />} />
          <Route path="/intelligence/readiness" element={<ProjectReadinessPage />} />
          <Route path="/intelligence/analytics" element={<EcosystemAnalyticsPage />} />
          <Route path="/intelligence/entities/:entityId" element={<EntityDetailPage />} />
          <Route path="/individual/discover" element={<IndividualDiscoveryPage />} />
          <Route path="/individual/profile" element={<IndividualProfilePage />} />
          <Route path="/organization/discover" element={<OrganizationDiscoveryPage />} />
          <Route path="/organization/proposals" element={<OrganizationProposalsPage />} />
          <Route path="/organization/proposals/new" element={<ProposalBuilderPage />} />
          <Route path="/organization/profile" element={<OrganizationProfilePage />} />
          <Route path="/government/projects" element={<GovernmentProjectsPage />} />
          <Route path="/government/reports" element={<ImpactReportingPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/messaging" element={<MessagingPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/activity" element={<ActivityFeedPage />} />
          <Route path="/search" element={<GlobalSearchPage />} />
          <Route path="/settings" element={<ProfileSettingsPage />} />
          <Route path="/issues" element={<IssuesPage />} />
          <Route path="/issues/new" element={<GovernmentIssueComposerPage />} />
          <Route path="/issues/:issueId/edit" element={<GovernmentIssueComposerPage />} />
          <Route path="/issues/wins" element={<OrgWinsPage />} />
          <Route path="/issues/upvotes" element={<IndividualUpvotesPage />} />
          <Route path="/issues/contributing" element={<IndividualContributingPage />} />
          <Route path="/issues/:issueId/compare" element={<GovernmentProposalComparePage />} />
          <Route path="/issues/:issueId/proposals/:proposalId" element={<GovernmentProposalDetailPage />} />
          <Route path="/issues/:issueId" element={<IssueDetailPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
