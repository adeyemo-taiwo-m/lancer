 import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import Signup from './Components/New users/Signup';
import Signin from './Components/Platform Users/signin';
import Landhome from './Components/Landing Page/home';
import Setup from './Pages/Setup/Setup';


import DashboardCl from './Pages/DashboardClient/DashboardCL';
import DashboardFr from './Pages/DashboardLancer/DashboardFr';


// Client Side Views
const ClientHome = lazy(() => import('./Pages/DashboardClient/ProjectReport'));
const ClientProjects = lazy(() => import('./Pages/DashboardClient/DashboardMain'));
const ClientMessages = lazy(() => import('./Sections/Client Side/Projects/PersonalMessages'));
const ClientAssistant = lazy(() => import('./Sections/Client Side/Client Assistant/DashboardClient'));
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
const LancerTaskPage = lazy(() => import('./Pages/TaskPage/Taskpage'));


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
                        <Route path="/profile_setup" element={<Setup/>} />
                        <Route path="/interview" element={<Interview/>}/>
                        <Route path="/task" element={<LancerTaskPage/>}/>
                        <Route path="/client-dashboard" element={<DashboardCl/>}/>
                        <Route path="/job-interview" element={<Interviewee />} />
                        <Route path="/client-assistant" element={<ClientAssistant />} />
                        <Route path="/assistant-modal" element={<AssistantModal />} />
                        <Route path='/freelancer-dashboard' element={<DashboardFr/>}/>
                        <Route path='/full-project' element={<ProjectDashboard/>}/>
                        <Route path='/project-view' element={<ProjectOverview/>}/>

                        {/* --- PROTECTED ROUTES --- */}
                        <Route element={<ProtectedRoute />}>
                            
                            {/* CLIENT DASHBOARD (Nested Routes) */}
                            <Route path="/client-dashboard" element={<DashboardCl />}>
                                <Route index element={<ClientProjects />} />
                                <Route path="projects" element={<ClientProjects />} />
                                <Route path="messages" element={<ClientMessages />} />
                                <Route path="assistant" element={<ClientAssistant />} />
                                <Route path="settings" element={<ClientSettings />} />
                                <Route path="notifications" element={<Notifications />} />
                                <Route path="profile" element={<ProfilePage />} />
                            </Route>

                            {/* FREELANCER DASHBOARD (Nested Routes) */}
                            <Route path="/freelancer-dashboard" element={<DashboardFr />}>
                            <Route index element={<FreelancerMainController />} />
                                <Route path="jobs" element={<FreelancerMainController />} />
                                <Route path="notifications" element={<FreelancerMainController />} />
                                <Route index element={<FreelancerHome />} />
                                <Route path="jobs" element={<FreelancerJobs />} />
                                <Route path="messages" element={<FreelancerMessages />} />
                                <Route path="settings" element={<FreelancerSettings />} />
                                <Route path="help" element={<FreelancerHelp />} />
                                <Route path="notifications" element={<Notifications />} />
                                <Route path="profile" element={<ProfilePage />} />
                            </Route>

                            {/* Standalone Protected Pages */}
                            <Route path="/interview" element={<Interview/>}/>
                            <Route path="/task" element={<LancerTaskPage/>}/>

                        </Route>

                        {/* --- FALLBACK --- */}
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </Suspense>
            </Router>
        </HelmetProvider>
    );
};

export default App;