import React, { useState, useEffect } from 'react';
import { 
  MapPin, 
  Edit3, 
  Loader2, 
  AlertCircle, 
  Building2, 
  Briefcase, 
  Mail, 
  Globe,
  User,
  Star,
  CheckCircle2
} from 'lucide-react';

// --- Helper Components ---

const StarRating = ({ rating, maxRating = 10 }) => {
  if (!rating) return null;
  // Convert 10-scale to 5-scale for visual simplicity, or keep 10. 
  // Here we normalize to 5 stars for the UI, but display the real score.
  const visualRating = (rating / maxRating) * 5; 
  
  return (
    <div className="flex items-center bg-yellow-50 px-2 py-1 rounded-lg border border-yellow-100">
      <Star size={14} className="text-yellow-500 fill-current mr-1" />
      <span className="font-bold text-gray-800 text-sm mr-1">{rating}</span>
      <span className="text-gray-400 text-xs">/ {maxRating}</span>
    </div>
  );
};

const generateAvatar = (firstname, lastname) => {
  const initials = `${firstname?.charAt(0) || ''}${lastname?.charAt(0) || ''}`.toUpperCase();
  const colors = [
    'bg-blue-600', 'bg-emerald-600', 'bg-violet-600', 'bg-rose-600', 
    'bg-indigo-600', 'bg-orange-600', 'bg-cyan-600', 'bg-slate-600'
  ];
  const colorIndex = ((firstname?.length || 0) + (lastname?.length || 0)) % colors.length;
  
  return (
    <div className={`w-full h-full ${colors[colorIndex]} rounded-full flex items-center justify-center text-white font-bold text-2xl shadow-inner`}>
      {initials}
    </div>
  );
};

// --- Main Component ---

const ProfilePage = () => {
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        // const accessToken = localStorage.getItem('access_jwt'); 
        // Add auth headers here...
        
        const API_URL = import.meta.env.VITE_API_URL;
        
        // Mocking the fetch for demonstration since I can't actually hit your API
        // In real code, uncomment the fetch below:
        const response = await fetch(`${API_URL}/api/profile`, {
             method: 'GET',
             headers: {
                 'Authorization': `Bearer ${localStorage.getItem('access_jwt')}`,
                 'Content-Type': 'application/json'
             }
        });
        
        const data = await response.json();

        if (!response.ok) throw new Error(data.error_message || 'Failed to fetch');

        if (data.well_received && data.profile_data) {
          const raw = data.profile_data;
          
          // Universal Data Mapper
          // This maps BOTH Client and Freelancer fields to a single state object
          const transformed = {
            // Identity (Shared)
            firstname: raw.firstname,
            lastname: raw.lastname,
            fullName: `${raw.firstname || ''} ${raw.lastname || ''}`.trim(),
            email: raw.email,
            username: raw.username,
            
            // Description (Shared - handles different naming conventions)
            bio: raw.description || raw.bio || "No bio provided.",

            // Client/Business Specifics
            companyName: raw.business_name || null,
            industry: raw.industry_category || null,
            role: raw.operational_role || null, // e.g. "Director"
            
            // Freelancer Specifics
            skill: raw.skill || null, // Single skill string from your earlier example
            skills: Array.isArray(raw.skills) ? raw.skills : (raw.skill ? [raw.skill] : []), 
            expertiseScore: raw.expertise_score || null,
            maxScore: 10, // Defaulting to 10 based on earlier context

            // Contact & Location (Shared)
            contactEmail: raw.contact_email || raw.email, // Fallback to main email
            website: raw.website_link || raw.portfolio_link || null,
            address: raw.address,
            location: [raw.state, raw.country].filter(Boolean).join(', '),
            fullAddress: [raw.address, raw.state, raw.country].filter(Boolean).join(', ')
          };
          
          setProfileData(transformed);
        }
      } catch (err) {
        console.error(err);
        setError('Failed to load profile data.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) return <div className="flex justify-center items-center min-h-screen bg-gray-50"><Loader2 className="animate-spin h-8 w-8 text-blue-600" /></div>;
  if (error) return <div className="p-8 text-center text-red-600">{error}</div>;
  if (!profileData) return null;

  // Determine if User is primarily a Business or Freelancer for styling cues
  // (We still display all data, but this helps with labels)
  const isBusiness = !!profileData.companyName;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        
        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          
          {/* Header Banner */}
          <div className={`h-32 relative ${isBusiness ? 'bg-slate-800' : 'bg-blue-600'}`}>
            <div className="absolute inset-0 bg-white/10 pattern-dots"></div> {/* subtle texture overlay */}
             <button className="absolute top-4 right-4 bg-black/20 hover:bg-black/30 text-white p-2 rounded-full backdrop-blur-sm transition-all">
                <Edit3 size={18} />
              </button>
          </div>

          <div className="px-6 pb-8 relative">
            
            {/* Avatar Row */}
            <div className="-mt-16 mb-6 flex justify-between items-end">
              <div className="w-32 h-32 rounded-full border-4 border-white shadow-md bg-white">
                {generateAvatar(profileData.firstname, profileData.lastname)}
              </div>
              
              {/* Optional: Freelancer Score Badge (Only shows if score exists) */}
              {profileData.expertiseScore && (
                 <div className="mb-2 hidden sm:block">
                    <StarRating rating={profileData.expertiseScore} maxRating={profileData.maxScore} />
                 </div>
              )}
            </div>

            {/* Identity Block */}
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                {profileData.fullName}
                {/* Logic: If business, verify check is implied by profile existence? Optional UI flair */}
              </h1>
              
              <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-gray-600 mt-2">
                {/* 1. Show Role/Title if available */}
                {(profileData.role || profileData.skill) && (
                  <span className="flex items-center font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded text-sm">
                    <Briefcase size={14} className="mr-1.5" />
                    {profileData.role || profileData.skill}
                  </span>
                )}

                {/* 2. Show Company Name (Business) */}
                {profileData.companyName && (
                  <span className="flex items-center text-sm font-medium">
                    <Building2 size={16} className="mr-1.5 text-gray-400" />
                    {profileData.companyName}
                  </span>
                )}

                {/* 3. Show Location (Shared) */}
                {profileData.location && (
                  <span className="flex items-center text-sm text-gray-500">
                    <MapPin size={16} className="mr-1 text-gray-400" />
                    {profileData.location}
                  </span>
                )}
              </div>
              
              {/* Mobile Only Rating (Layout shift protection) */}
              {profileData.expertiseScore && (
                 <div className="mt-3 sm:hidden inline-block">
                    <StarRating rating={profileData.expertiseScore} maxRating={profileData.maxScore} />
                 </div>
              )}
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Left Column (Main Info) */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* About Section */}
                <section>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                    {isBusiness ? "Company Overview" : "Professional Bio"}
                  </h3>
                  <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                    {profileData.bio}
                  </p>
                </section>

                {/* Conditional: Skills Section (Freelancer) */}
                {profileData.skills.length > 0 && (
                  <section>
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Skills & Expertise</h3>
                    <div className="flex flex-wrap gap-2">
                      {profileData.skills.map((skill, index) => (
                        <span key={index} className="px-3 py-1.5 bg-gray-100 text-gray-700 text-sm rounded-full border border-gray-200 font-medium">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </section>
                )}
              </div>

              {/* Right Column (Sidebar Details) */}
              <div className="space-y-6">
                
                {/* Contact Card */}
                <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
                  <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center">
                    <User size={16} className="mr-2 text-blue-600" />
                    Details
                  </h3>
                  
                  <div className="space-y-4">
                    {/* Industry (Business) */}
                    {profileData.industry && (
                      <div>
                        <span className="text-xs text-gray-500 block mb-1">Industry</span>
                        <span className="text-sm font-medium text-gray-900">{profileData.industry}</span>
                      </div>
                    )}

                    {/* Email */}
                    {profileData.contactEmail && (
                      <div className="break-words">
                        <span className="text-xs text-gray-500 block mb-1">Email</span>
                        <a href={`mailto:${profileData.contactEmail}`} className="text-sm font-medium text-blue-600 hover:underline flex items-center gap-1">
                          {profileData.contactEmail}
                        </a>
                      </div>
                    )}

                    {/* Website */}
                    {profileData.website && (
                      <div>
                        <span className="text-xs text-gray-500 block mb-1">Website</span>
                        <a href={profileData.website} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-blue-600 hover:underline flex items-center">
                          <Globe size={12} className="mr-1" /> Visit Link
                        </a>
                      </div>
                    )}
                    
                    {/* Full Address */}
                    {profileData.fullAddress && (
                      <div>
                        <span className="text-xs text-gray-500 block mb-1">Address</span>
                        <span className="text-sm text-gray-700">{profileData.fullAddress}</span>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;