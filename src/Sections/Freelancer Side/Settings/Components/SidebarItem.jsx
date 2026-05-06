import React from 'react'

const SidebarItem = ({ icon, label, active = false, onClick }) => (
    <div onClick={onClick} className={`flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-colors ${active ? 'bg-indigo-50 text-indigo-600' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
        }`}>
        {icon}
        <span className="text-sm font-medium">{label}</span>
    </div>
);

export default SidebarItem
