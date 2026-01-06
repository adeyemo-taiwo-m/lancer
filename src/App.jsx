import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import Signup from './Components/New users/Signup';
import Signin from './Components/Platform Users/signin';
import Landhome from './Components/Landing Page/home';
import Setup from './Pages/Setup/Setup';


import DashboardCl from './Pages/DashboardClient/DashboardCL';
import DashboardFr from './Pages/DashboardLancer/DashboardFr';
import LancerTaskPage from './Pages/TaskPage/Taskpage';
import ClientAssistant from './Sections/Client Side/Client Assistant/DashboardClient';
import Interviewee from './Sections/Freelancer Side/Interview/jobInterview';
import ProjectDashboard from './Sections/Client Side/Projects/Projects';
import AssistantModal from './Sections/Client Side/Client Assistant/AssistantModal';
import ProjectOverview from './Sections/Client Side/Projects/ProjectDashboard';
import DynamicDashboard from './Pages/DashboardClient/ProjectReport';
import MessageView from './Sections/Client Side/Projects/PersonalMessages';
import GeneralSettings from './Sections/Client Side/Settings/General';
import Interview from './Pages/Interview/Interview';

const App = () => {
   

    return (
        <HelmetProvider>
            <Router> 
                <Suspense fallback={'loading...'}>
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

                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </Suspense>
            </Router>
        </HelmetProvider>
    );
};

export default App;