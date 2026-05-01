import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import Signup from './Components/New users/Signup';
import Signin from './Components/Platform Users/signin';
import Landhome from './Components/Landing Page/home';
import Setup from './Pages/Setup/Setup';


import DashboardCl from './Pages/DashboardClient/DashboardCL';
import DashboardFr from './Pages/DashboardLancer/DashboardFr';
import DynamicDashboard from './Pages/DashboardClient/ProjectReport';
import LancerTaskPage from './Pages/TaskPage/Taskpage';
import ClientAssistant from './Sections/Client Side/Client Assistant/DashboardClient';
import Interviewee from './Sections/Freelancer Side/Interview/jobInterview';
import ProjectDashboard from './Sections/Client Side/Projects/Projects';
import AssistantModal from './Sections/Client Side/Client Assistant/AssistantModal';
import ProjectOverview from './Sections/Client Side/Projects/ProjectDashboard';
import MessageView from './Sections/Client Side/Projects/PersonalMessages';
import GeneralSettings from './Sections/Client Side/Settings/General';
import FullProjectDashboard from './Sections/Client Side/Projects/Projects';
import ProjectIndex from './Sections/Client Side/Projects/ProjectIndex';
import ProtectedRoute from './utils/AuthGuard/ProtectedRoute';
import FullJobsDashboard from './Sections/Jobs/FullJobsDashboard';
import Daashboardmain from './Sections/Freelancer Side/DashboardView/Daashboardmain';
import DashboardView from './Sections/Freelancer Side/DashboardView/DashboardView';
import DashboardMain from './Pages/DashboardClient/DashboardMain';
import JobsDashboard from './Sections/Jobs/JobDahboard';
import SettingsPage from './Sections/Freelancer Side/Settings/SettingsPage';
import Prosettings from './Sections/Profile Settings/Prosettings';

// Client Side Views
const ClientHome = lazy(() => import('./Pages/DashboardClient/ProjectReport'));
const ClientProjects = lazy(() => import('./Pages/DashboardClient/DashboardMain'));
const ClientMessages = lazy(() => import('./Sections/Client Side/Projects/PersonalMessages'));
const ClientSettings = lazy(() => import('./Sections/Client Side/Settings/General'));

// Freelancer Side Views
const FreelancerHome = lazy(() => import('./Sections/Freelancer Side/DashboardView/DashboardView'));
const FreelancerMainController = lazy(() => import('./Sections/Freelancer Side/DashboardView/Daashboardmain'));
const FreelancerJobs = lazy(() => import('./Sections/Jobs/JobDahboard'));
const FreelancerMessages = lazy(() => import('./Sections/ChatSpace/ConversationList'));
const FreelancerSettings = lazy(() => import('./Sections/Profile Settings/Prosettings'));
const FreelancerHelp = lazy(() => import('./Sections/Gethelp/Help'));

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
            <Router>
                <Suspense fallback={<PageLoader />}>
                    <Routes>
                        {/* --- PUBLIC ROUTES --- */}
                        <Route path="/" element={<Landhome />} />
                        <Route path="/signup" element={<Signup />} />
                        <Route path="/login" element={<Signin />} />

                        {/* Auth-Only Route (Profile Setup) */}
                        <Route element={<ProtectedRoute />}>
                            <Route path="/profile_setup" element={<Setup />} />
                            <Route path="/interview" element={<Interview />} />
                            <Route path="/task" element={<LancerTaskPage />} />
                            <Route path="/client-dashboard" element={<DashboardCl />}>
                                <Route index element={<DynamicDashboard />}></Route>
                                <Route path="/client-dashboard/projects" element={<ProjectIndex />}>
                                    <Route index element={<ProjectOverview />} />
                                    <Route path='/client-dashboard/projects/:id' element={<FullProjectDashboard />} />
                                </Route>
                                <Route path="/client-dashboard/settings" element={<GeneralSettings />} />
                            </Route >

                            <Route path="/job-interview" element={<Interviewee />} />
                            <Route path="/client-assistant" element={<ClientAssistant />} />
                            <Route path="/assistant-modal" element={<AssistantModal />} />
                            {/* freelancer routes */}
                            <Route path='/freelancer-dashboard' element={<DashboardFr />}>
                                <Route index element={<DashboardView />} />
                                <Route path='/freelancer-dashboard/settings2' element={<SettingsPage />} />
                                <Route path='/freelancer-dashboard/settings' element={<FreelancerSettings />} />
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