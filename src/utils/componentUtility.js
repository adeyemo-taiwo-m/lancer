import {LayoutDashboard, Briefcase, LucideMessageSquareText, Settings, User, FileTextIcon} from 'lucide-react'


export const sidebarComponent = [
    {id: 1, componentName: 'Dashboard', componentIcon: LayoutDashboard, path: '/client-dashboard'},
    {id: 2, componentName: 'Projects', componentIcon: Briefcase, path: '/client-dashboard/projects'},
    {id: 3, componentName: 'Documents', componentIcon: FileTextIcon, path: '/client-dashboard/documents' },
    {id: 4, componentName: 'settings', componentIcon: Settings, path: '/client-dashboard/settings' },
]

export const userComponent = [
    {id: 1, componentName: 'View profile', componentIcon: User, label: 'profile'},
    {id: 2, componentName: 'Settings', componentIcon: Settings, label: 'settings'},
]

