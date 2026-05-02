import React, { useState } from 'react';
import { User, Bell, Shield, Settings, Camera, Mail, Phone, MapPin, Menu, X, ShieldCheck, CreditCard, HelpCircle } from 'lucide-react';
import CustomSelect from './Components/CustomSelect';
import ThemeOption from './Components/ThemeOption';
import ProfileSettings from './Tabs/ProfileSettings';
import PreferencesSettings from './Tabs/PreferencesSettings';
import SecuritySettings from './Tabs/SecuritySettings';
import BillingSettings from './Tabs/BillingSettings';
import NotificationSettings from './Tabs/NotificationSettings';
import SidebarItem from './Components/SidebarItem';

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const settingsTabs = [
    {
      id: 'profile',
      label: 'Profile',
      icon: User,
      description: 'Update your personal information and profile details.'
    },
    {
      id: 'account',
      label: 'Account',
      icon: ShieldCheck,
      description: 'Manage your account settings and preferences'
    },
    {
      id: 'billing',
      label: 'Billing',
      icon: CreditCard,
      description: 'Manage your billing settings and preferences'
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      description: 'Manage your notification preferences and alerts.'
    },
    {
      id: 'security',
      label: 'Security',
      icon: Shield,
      description: 'Configure your security settings and privacy options.'
    },
    {
      id: 'preferences',
      label: 'Preferences',
      icon: Settings,
      description: 'Customize your application preferences and display options.'
    }
  ];

  const renderProfileSettings = () => (<ProfileSettings />);
  const renderNotificationSettings = () => (<NotificationSettings />);
  const renderSecuritySettings = () => (<SecuritySettings />);
  const renderBillingSettings = () => (<BillingSettings />);
  const renderPreferencesSettings = () => (<PreferencesSettings />);

  const renderContent = () => {
    switch (activeTab) {
      case 'profile':
        return renderProfileSettings();
      case 'notifications':
        return renderNotificationSettings();
      case 'security':
        return renderSecuritySettings();
      case 'preferences':
        return renderPreferencesSettings();
      case 'billing':
        return renderBillingSettings();
      default:
        return renderProfileSettings();
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-6 bg-white basic-font min-h-screen">
      {/* Mobile Menu Toggle Button */}
      <div className="lg:hidden flex justify-end mb-4">
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 rounded-lg text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <div className={`w-full lg:w-72 space-y-2 ${isMobileMenuOpen ? 'block' : 'hidden'} lg:block`}>
        <nav className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm space-y-1">
          {settingsTabs.map((tab) => {
            const IconComponent = tab.icon;

            return (
              <SidebarItem
                onClick={() => {
                  setActiveTab(tab.id);
                  setIsMobileMenuOpen(false); // Close menu on tab selection
                }}
                active={activeTab === tab.id}
                key={tab.id}
                icon={<IconComponent size={18} />}
                label={tab.label}
              />
            );
          })}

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

      {/* Right Content Area */}
      <div className={`flex-1 ${isMobileMenuOpen ? 'hidden' : 'block'} lg:block`}>
        {renderContent()}
      </div>
    </div>
  );
};

export default SettingsPage;