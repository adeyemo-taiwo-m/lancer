import React, { useState } from 'react';
import {
  User,
  Bell,
  Lock,
  CreditCard,
  Globe,
  ShieldCheck,
  HelpCircle
} from 'lucide-react';
import CustomSelect from './Components/CustomSelect';
import SidebarItem from './Components/SidebarItem';

const SettingsPage = () => {

  const [selectedTheme, setSelectedTheme] = useState('light');
  return (
    <div className="p-8 bg-[#F9FAFB] min-h-screen">
      {/* Header Section */}
      <div className="mb-8 bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500">Manage your profile settings and preferences</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Settings Sidebar */}
        <div className="w-full lg:w-72 space-y-2">
          <nav className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm space-y-1">
            <SidebarItem icon={<User size={18} />} label="Profile Settings" />
            <SidebarItem icon={<Bell size={18} />} label="Notification Preferences" />
            <SidebarItem icon={<Lock size={18} />} label="Security" />
            <SidebarItem icon={<CreditCard size={18} />} label="Billing" />
            <SidebarItem icon={<Globe size={18} />} label="Preferences" active />
            <SidebarItem icon={<ShieldCheck size={18} />} label="Account" />

            {/* Help Box */}
            <div className="mt-6 p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2 mb-2 text-gray-700">
                <HelpCircle size={18} />
                <span className="font-semibold text-sm">Need help?</span>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">
                Check our documentation or contact support
              </p>
            </div>
          </nav>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 bg-white p-8 rounded-xl border border-gray-100 shadow-sm">
          <section className="mb-10">
            <div className="my-6">
              <h2 className="text-lg font-bold text-gray-900">Preferences</h2>
            </div>
            <div className="space-y-6 ">
              <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">Language & Region</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <CustomSelect label="Language" defaultValue="English" />
                <CustomSelect label="Time Zone" defaultValue="Pacific Time (US & Canada)" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <CustomSelect label="Currency" defaultValue="USD - US Dollar" />
              </div>
            </div>
          </section>

          <hr className="my-10 border-gray-100" />

          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2">Appearance Settings</h2>
            <p className="text-gray-400 text-sm mb-8">Customize the look and feel of the platform.</p>

            <h3 className="text-sm font-medium text-gray-900 mb-4">Theme</h3>
            <div className="flex flex-wrap gap-6">


              <div className="flex flex-wrap gap-6">
                <ThemeOption
                  label="Light"
                  value="light"
                  active={selectedTheme === 'light'}
                  onChange={setSelectedTheme}
                  dots={['#F59E0B', '#EF4444', '#22C55E']}
                />

                <ThemeOption
                  label="Dark"
                  value="dark"
                  isDark
                  active={selectedTheme === 'dark'}
                  onChange={setSelectedTheme}
                  dots={['#F59E0B', '#EF4444', '#22C55E']}
                />
              </div>
              );
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

// Sub-components for cleaner structure




const ThemeOption = ({ label, value, active, onChange, isDark = false, dots = [] }) => (
  <label className="block">
    {/* Visually hidden radio input for functional form handling */}
    <input
      type="radio"
      name="theme-selection"
      value={value}
      checked={active}
      onChange={() => onChange(value)}
      className="sr-only" // Tailwind utility to hide but keep accessible
    />

    <div
      className={`w-64 border-2 rounded-xl overflow-hidden cursor-pointer transition-all ${active
        ? 'border-indigo-600 ring-4 ring-indigo-50'
        : 'border-gray-100 hover:border-gray-200'
        }`}
    >
      <div className="p-4 flex items-center gap-3 border-b border-gray-50 bg-white">
        {/* Custom Styled Radio Indicator */}
        <div
          className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${active ? 'border-indigo-600' : 'border-gray-300'
            }`}
        >
          {active && <div className="w-2 h-2 rounded-full bg-indigo-600" />}
        </div>

        <span className="text-sm font-medium text-gray-700">{label}</span>
      </div>

      {/* Visual Preview Section */}
      <div className={`h-24 p-4 ${isDark ? 'bg-[#111827]' : 'bg-gray-50'}`}>
        <div className="flex gap-1.5 mb-3">
          {dots.map((color, i) => (
            <div
              key={i}
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
        <div
          className={`h-full rounded-t-lg ${isDark ? 'bg-[#1F2937]' : 'bg-white shadow-sm'
            }`}
        />
      </div>
    </div>
  </label>
);

export default SettingsPage;