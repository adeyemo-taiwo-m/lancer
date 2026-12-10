import React, { useState, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  Briefcase,
  User,
  Bell,
  Lock,
  CreditCard,
  Globe,
  Shield,
  HelpCircle,
  ChevronRight,
} from 'lucide-react';
import useAxiosPrivate from '../../../Components/axios/useAxiosPrivate';
import ChangePasswordSection from '../../../Components/Security/ChangePasswordSection';

const ProjectSettings = ({ project = null }) => {
  const { id: routeId } = useParams();
  const projectId = project?.id ?? project?.project_id ?? routeId ?? sessionStorage.getItem('PROJECT_ID');
  const userData = useSelector((state) => state.user.userData);
  const axiosPrivate = useAxiosPrivate();

  const [profileData, setProfileData] = useState(null);
  const [settingsPosition, setSettingsPosition] = useState(project?.position ?? null);
  const [permissionsMeta, setPermissionsMeta] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState(projectId ? 'project_details' : 'profile');

  const [projectForm, setProjectForm] = useState({
    project_title: project?.project_title || project?.title || '',
    description: project?.description || '',
    budget: project?.budget ?? '',
    status: project?.status || 'on-track',
  });

  const [profileForm, setProfileForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    location: '',
    bio: '',
  });

  const populateProfileForm = useCallback((data) => {
    if (!data) return;
    setProfileForm({
      fullName: `${data.firstname || ''} ${data.lastname || ''}`.trim(),
      email: data.email || data.contact_email || '',
      phone: data.phone || '',
      location: data.location || [data.state, data.country].filter(Boolean).join(', ') || '',
      bio: data.profile_bio || data.bio || data.description || '',
    });
  }, []);

  const populateProjectForm = useCallback((settingsObj, fallbackProject) => {
    const details =
      settingsObj?.project_details ||
      settingsObj?.project ||
      settingsObj ||
      {};
    setProjectForm({
      project_title:
        details.project_title ||
        details.title ||
        fallbackProject?.project_title ||
        fallbackProject?.title ||
        '',
      description:
        details.description ?? fallbackProject?.description ?? '',
      budget:
        details.budget ?? fallbackProject?.budget ?? '',
      status:
        details.status || fallbackProject?.status || 'on-track',
    });
  }, []);

  const fetchSettingsData = useCallback(async () => {
    setIsLoading(true);
    try {
      const requests = [axiosPrivate.get('profile_setup')];
      if (projectId) {
        requests.push(axiosPrivate.get(`projects/${projectId}/settings`));
      }

      const [profileRes, projectSettingsRes] = await Promise.allSettled(requests);

      if (profileRes.status === 'fulfilled') {
        const data = profileRes.value?.data || {};
        const raw =
          Array.isArray(data) && data.length > 0
            ? data[0]?.profile_data
            : data?.profile_data;
        if (raw) {
          setProfileData(raw);
          populateProfileForm(raw);
        }
      } else if (userData) {
        const fallbackData = {
          firstname: userData.firstname,
          lastname: userData.lastname,
          username: userData.username,
          email: userData.email,
        };
        setProfileData(fallbackData);
        populateProfileForm(fallbackData);
      }

      if (projectSettingsRes && projectSettingsRes.status === 'fulfilled') {
        const resData = projectSettingsRes.value?.data || {};
        const settingsPayload = resData.settings || resData;
        if (resData.position) setSettingsPosition(resData.position);
        if (resData.permissions_metadata) setPermissionsMeta(resData.permissions_metadata);
        populateProjectForm(settingsPayload, project);
      } else {
        populateProjectForm(null, project);
      }
    } finally {
      setIsLoading(false);
    }
  }, [axiosPrivate, projectId, project, userData, populateProfileForm, populateProjectForm]);

  useEffect(() => {
    fetchSettingsData();
  }, [fetchSettingsData]);

  const handleProjectChange = (e) => {
    const { name, value } = e.target;
    setProjectForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveProject = async () => {
    if (!projectId) {
      toast.error('Missing project ID.');
      return;
    }
    setIsSaving(true);
    try {
      const parsedBudget =
        projectForm.budget !== '' && projectForm.budget !== null
          ? Number(projectForm.budget)
          : null;

      const payload = {
        section: 'project_details',
        project_id: Number(projectId) || projectId,
        data: {
          project_title: projectForm.project_title.trim(),
          description: projectForm.description.trim(),
          ...(Number.isFinite(parsedBudget) ? { budget: parsedBudget } : {}),
          status: projectForm.status,
        },
      };

      const response = await axiosPrivate.put(`projects/${projectId}/settings`, payload);
      if (response?.data?.well_received === false) {
        throw new Error(
          response.data.error_message ||
            response.data.message ||
            'Failed to update project settings.'
        );
      }
      toast.success(response?.data?.message || 'Project settings saved successfully.');
    } catch (error) {
      const msg =
        error?.response?.data?.error_message ||
        error?.response?.data?.message ||
        error?.message ||
        'Failed to save project settings.';
      toast.error(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      const nameParts = profileForm.fullName.trim().split(/\s+/).filter(Boolean);
      const firstname = nameParts[0] || '';
      const lastname = nameParts.slice(1).join(' ');
      const locationParts = profileForm.location
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        ...(firstname ? { firstname } : {}),
        ...(lastname ? { lastname } : {}),
        ...(profileForm.email.trim()
          ? { email: profileForm.email.trim(), contact_email: profileForm.email.trim() }
          : {}),
        ...(profileForm.bio.trim()
          ? { profile_bio: profileForm.bio.trim(), description: profileForm.bio.trim() }
          : {}),
        ...(locationParts.length >= 2
          ? { state: locationParts[0], country: locationParts.slice(1).join(', ') }
          : locationParts.length === 1
          ? { address: locationParts[0] }
          : {}),
      };

      const response = await axiosPrivate.put('profile_setup', payload);
      if (response?.data?.well_received === false) {
        throw new Error(
          response.data.error_message ||
            response.data.message ||
            'Failed to update profile.'
        );
      }
      toast.success(response?.data?.message || 'Profile settings saved successfully.');
      fetchSettingsData();
    } catch (error) {
      const msg =
        error?.response?.data?.error_message ||
        error?.response?.data?.message ||
        error?.message ||
        'Failed to save settings. Please try again.';
      toast.error(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const canEditProjectDetails =
    permissionsMeta?.can_edit_project !== false &&
    permissionsMeta?.project_details?.editable !== false &&
    settingsPosition !== 'team_lead' &&
    settingsPosition !== 'worker' &&
    settingsPosition !== 'org_admin';

  const getInitials = () => {
    const f = profileData?.firstname?.charAt(0) || '';
    const l = profileData?.lastname?.charAt(0) || '';
    return `${f}${l}`.toUpperCase() || 'U';
  };

  const settingsTabs = [
    ...(projectId
      ? [{ id: 'project_details', label: 'Project Details', icon: Briefcase, available: true }]
      : []),
    { id: 'profile', label: 'Profile Settings', icon: User, available: true },
    { id: 'security', label: 'Security', icon: Lock, available: true },
    { id: 'notifications', label: 'Notification Preferences', icon: Bell, available: false },
    { id: 'billing', label: 'Billing', icon: CreditCard, available: false },
    { id: 'preferences', label: 'Preferences', icon: Globe, available: false },
    { id: 'account', label: 'Account', icon: Shield, available: false },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full py-16">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-gray-50 p-4 sm:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-2">Settings</h1>
        <p className="text-gray-500 text-sm sm:text-base">
          Manage your project configuration, profile details, and account security
        </p>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-12 gap-6">
        {/* Left Sidebar Navigation */}
        <div className="col-span-12 lg:col-span-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <nav className="space-y-2">
              {settingsTabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-blue-50 text-blue-600'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon size={18} className="flex-shrink-0" />
                      <span className="truncate">{tab.label}</span>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {!tab.available && (
                        <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-gray-100 text-gray-500">
                          Soon
                        </span>
                      )}
                      <ChevronRight
                        size={16}
                        className={activeTab === tab.id ? 'text-blue-600' : 'text-gray-400'}
                      />
                    </div>
                  </button>
                );
              })}
            </nav>

            {/* Help Section */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <div className="flex items-center gap-3 px-4 py-2 text-gray-700 text-sm font-medium">
                <HelpCircle size={18} />
                <span>Need help?</span>
              </div>
              <p className="px-4 mt-1 text-xs text-gray-500">
                Contact your workspace administrator for permission or governance updates.
              </p>
            </div>
          </div>
        </div>

        {/* Right Content Area */}
        <div className="col-span-12 lg:col-span-8">
          {activeTab === 'project_details' && projectId && (
            <div className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-1">Project Details</h2>
              <p className="text-sm text-gray-500 mb-6">
                {canEditProjectDetails
                  ? 'Update the core metadata for this project workspace.'
                  : 'View the core metadata for this project workspace (read-only for your project position).'}
              </p>

              <div className="space-y-5">
                <div>
                  <label
                    htmlFor="project_title"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Project Title
                  </label>
                  <input
                    type="text"
                    id="project_title"
                    name="project_title"
                    value={projectForm.project_title}
                    onChange={handleProjectChange}
                    disabled={!canEditProjectDetails}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-600"
                    placeholder="Enter project title"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="budget"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Allocated Budget
                    </label>
                    <input
                      type="number"
                      id="budget"
                      name="budget"
                      value={projectForm.budget}
                      onChange={handleProjectChange}
                      disabled={!canEditProjectDetails}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-600"
                      placeholder="Unavailable"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="status"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Status
                    </label>
                    <select
                      id="status"
                      name="status"
                      value={projectForm.status}
                      onChange={handleProjectChange}
                      disabled={!canEditProjectDetails}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white disabled:bg-gray-50 disabled:text-gray-600"
                    >
                      <option value="on-track">On Track</option>
                      <option value="at-risk">At Risk</option>
                      <option value="overdue">Overdue</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="description"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Description
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    rows={4}
                    value={projectForm.description}
                    onChange={handleProjectChange}
                    disabled={!canEditProjectDetails}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none disabled:bg-gray-50 disabled:text-gray-600"
                    placeholder="Describe project objectives and deliverables"
                  />
                </div>
              </div>

              {canEditProjectDetails && (
                <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => populateProjectForm(null, project)}
                    disabled={isSaving}
                    className="px-6 py-2.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveProject}
                    disabled={isSaving}
                    className="px-6 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2 cursor-pointer"
                  >
                    {isSaving ? 'Saving...' : 'Save Project Settings'}
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8">
              {/* Profile Picture Section */}
              <div className="mb-8">
                <h3 className="text-sm font-medium text-gray-700 mb-4">Profile Picture</h3>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-pink-400 via-purple-400 to-purple-500 flex items-center justify-center flex-shrink-0 shadow-lg">
                    <span className="text-white font-bold text-2xl">{getInitials()}</span>
                  </div>
                </div>
              </div>

              {/* Profile Form */}
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="fullName"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Full Name
                    </label>
                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      value={profileForm.fullName}
                      onChange={handleProfileChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={profileForm.email}
                      onChange={handleProfileChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={profileForm.phone}
                      onChange={handleProfileChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="location"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Location
                    </label>
                    <input
                      type="text"
                      id="location"
                      name="location"
                      value={profileForm.location}
                      onChange={handleProfileChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="San Francisco, CA"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="bio"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Bio
                  </label>
                  <textarea
                    id="bio"
                    name="bio"
                    value={profileForm.bio}
                    onChange={handleProfileChange}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    placeholder="Share a short summary about your role and focus."
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => populateProfileForm(profileData)}
                  disabled={isSaving}
                  className="px-6 py-2.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveProfile}
                  disabled={isSaving}
                  className="px-6 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2 cursor-pointer"
                >
                  {isSaving ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'security' && <ChangePasswordSection />}

          {!['project_details', 'profile', 'security'].includes(activeTab) && (
            <div className="bg-white rounded-xl border border-gray-200 p-8">
              <div className="text-center py-12 max-w-md mx-auto">
                <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  {activeTab === 'notifications' && <Bell size={24} className="text-blue-600" />}
                  {activeTab === 'billing' && <CreditCard size={24} className="text-blue-600" />}
                  {activeTab === 'preferences' && <Globe size={24} className="text-blue-600" />}
                  {activeTab === 'account' && <Shield size={24} className="text-blue-600" />}
                </div>
                <span className="inline-block px-3 py-1 rounded-full bg-gray-100 text-gray-600 text-xs font-medium mb-3">
                  Coming Soon
                </span>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {settingsTabs.find((t) => t.id === activeTab)?.label}
                </h3>
                <p className="text-sm text-gray-600">
                  Workspace controls for this section are not yet enabled in your environment.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectSettings;
