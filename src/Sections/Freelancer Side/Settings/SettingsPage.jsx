import React, { useState } from 'react';
import { User, Bell, Shield, Settings, Camera, Mail, Phone, MapPin, Menu, X, ShieldCheck, CreditCard } from 'lucide-react'; // Import Menu and X icons
import CustomSelect from './Components/CustomSelect';
import ThemeOption from './Components/ThemeOption';
import ProfileSettings from './Tabs/ProfileSettings';
import PreferencesSettings from './Tabs/PreferencesSettings';
import SecuritySettings from './Tabs/SecuritySettings';
import BillingSettings from './Tabs/BillingSettings';
import NotificationSettings from './Tabs/NotificationSettings';

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); // State for mobile menu
  const [selectedTheme, setSelectedTheme] = useState('light');


  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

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

      {/* Left Sidebar - Settings Navigation */}
      {/* Added responsive classes: hidden on mobile by default, flex when menu is open, lg:flex for large screens */}
      <div className={`w-full lg:w-64 bg-white rounded-lg border border-gray-200 p-4 h-fit shadow-sm ${isMobileMenuOpen ? 'block' : 'hidden'} lg:block`}>
        <nav className="space-y-2">
          {settingsTabs.map((tab) => {
            const IconComponent = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setIsMobileMenuOpen(false); // Close menu on tab selection
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${activeTab === tab.id
                  ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-700'
                  : 'text-gray-700 hover:bg-gray-50'
                  }`}
              >
                <IconComponent size={20} className={activeTab === tab.id ? 'text-blue-700' : 'text-gray-400'} />
                <span className="font-medium">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Right Content Area */}
      {/* Show content area on mobile only if the menu is closed OR on large screens */}
      <div className={`flex-1 ${isMobileMenuOpen ? 'hidden' : 'block'} lg:block`}>
        {renderContent()}
      </div>
    </div>
  );
};

export default SettingsPage;