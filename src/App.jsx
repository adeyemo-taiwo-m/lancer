import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { ToastContainer } from "react-toastify";


import Signup from './Components/New users/Signup';
import Signin from './Components/Platform Users/signin';
import ForgotPassword from './Components/Platform Users/ForgotPassword';
import Landhome from './Components/Landing Page/home';
import Setup from './Pages/Setup/Setup';
import ProtectedRoute from './utils/AuthGuard/ProtectedRoute';
import LancerTaskPage from './Pages/TaskPage/Taskpage';
import ProjectIndex from './Sections/Client Side/Projects/ProjectIndex';
import ClientDocument from './Pages/Document/clientDocument';

// --- LAZY LOADED VIEWS ---

// Client Dashboards & Sections
const DashboardCl = lazy(() => import('./Pages/DashboardClient/DashboardCL'));
const ClientHome = lazy(() => import('./Pages/DashboardClient/ProjectReport'));
const DynamicDashboard = lazy(() => import('./Pages/DashboardClient/ProjectReport'));
const ClientProjects = lazy(() => import('./Pages/DashboardClient/DashboardMain'));
const ClientMessages = lazy(() => import('./Sections/Client Side/Projects/PersonalMessages'));
const ClientSettings = lazy(() => import('./Sections/Client Side/Settings/General'));
const ClientAssistant = lazy(() => import('./Sections/Client Side/Client Assistant/DashboardClient'));
const ProjectOverview = lazy(() => import('./Sections/Client Side/Projects/ProjectDashboard'));
const AssistantModal = lazy(() => import('./Sections/Client Side/Client Assistant/AssistantModal'));
const FullProjectDashboard = lazy(() => import('./Sections/Client Side/Projects/Projects'));
const GeneralSettings = lazy(() => import('./Sections/Client Side/Settings/General'));

// Freelancer Dashboards & Sections
const DashboardFr = lazy(() => import('./Pages/DashboardLancer/DashboardFr'));
const FreelancerHome = lazy(() => import('./Sections/Freelancer Side/DashboardView/DashboardView'));
const FreelancerMainController = lazy(() => import('./Sections/Freelancer Side/DashboardView/Daashboardmain'));
const DashboardView = lazy(() => import('./Sections/Freelancer Side/DashboardView/DashboardView'));
const Daashboardmain = lazy(() => import('./Sections/Freelancer Side/DashboardView/Daashboardmain'));
const FreelancerJobs = lazy(() => import('./Sections/Jobs/JobDashboard'));
const JobsDashboard = lazy(() => import('./Sections/Jobs/JobDashboard'));
const FullJobsDashboard = lazy(() => import('./Sections/Jobs/FullJobsDashboard'));
const FreelancerMessages = lazy(() => import('./Sections/ChatSpace/ConversationList'));
const FreelancerSettings = lazy(() => import('./Sections/Freelancer Side/Settings/SettingsPage'));
const FreelancerHelp = lazy(() => import('./Sections/Gethelp/Help'));
const Interviewee = lazy(() => import('./Sections/Freelancer Side/Interview/jobInterview'));

// Shared Views
const Notifications = lazy(() => import('./Pages/Notifications/Notifications'));
const ProfilePage = lazy(() => import('./Pages/profile'));
const Interview = lazy(() => import('./Pages/Interview/Interview'));

// --- LOADING SPINNER ---
const PageLoader = () => (
    <div className="flex items-center justify-center h-full w-full min-h-[500px] bg-gray-50">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
);

const App = () => {
    return (
        <HelmetProvider>
            <ToastContainer
              position="top-right"
              autoClose={3000}
              hideProgressBar={false}
              newestOnTop
              closeOnClick
              pauseOnHover
            />
            <Router>
                <Suspense fallback={<PageLoader />}>
                    <Routes>
                        {/* --- PUBLIC ROUTES --- */}
                        <Route path="/" element={<Landhome />} />
                        <Route path="/signup" element={<Signup />} />
                        <Route path="/login" element={<Signin />} />
                        <Route path="/signin" element={<Navigate to="/login" replace />} />
                        <Route path="/forgot-password" element={<ForgotPassword />} />

                        {/* Auth-Only Route (Profile Setup) */}
                        <Route element={<ProtectedRoute />}>
                            <Route path="/profile_setup" element={<Setup />} />
                            <Route path="/interview" element={<Interview />} />
                            <Route path="/task" element={<LancerTaskPage />} />

                            <Route path="/client-dashboard" element={<DashboardCl />}>
                                <Route index element={<DynamicDashboard />} />
                                <Route path="/client-dashboard/projects" element={<ProjectIndex />}>
                                    <Route index element={<ProjectOverview />} />
                                    <Route path='/client-dashboard/projects/:id' element={<FullProjectDashboard />} />
                                </Route>
                                <Route path='/client-dashboard/documents' element={<ClientDocument/>} />
                                <Route path="/client-dashboard/settings" element={<GeneralSettings />} />
                                <Route path="/client-dashboard/notifications" element={<Notifications />} />
                                <Route path="/client-dashboard/profile" element={<ProfilePage />} />
                            </Route>

                            <Route path="/job-interview" element={<Interviewee />} />
                            <Route path="/client-assistant" element={<ClientAssistant />} />
                            <Route path="/assistant-modal" element={<AssistantModal />} />

                            {/* freelancer routes */}
                            <Route path='/freelancer-dashboard' element={<DashboardFr />}>
                                <Route index element={<DashboardView />} />
                                <Route path='/freelancer-dashboard/settings' element={<FreelancerSettings />} />
                                <Route path='/freelancer-dashboard/notifications' element={<Notifications />} />
                                <Route path='/freelancer-dashboard/profile' element={<ProfilePage />} />
                                <Route path='/freelancer-dashboard/jobs' element={<ProjectIndex />}>
                                    <Route index element={<JobsDashboard />} />
                                    <Route path='/freelancer-dashboard/jobs/:id' element={<FullJobsDashboard />} />
                                </Route>
                            </Route>
                            {/* <Route path='/project-view' element={<ProjectOverview/>}/> */}
                        </Route>

                    </Routes>
                </Suspense>
            </Router>
        </HelmetProvider>
    );
};

export default App;