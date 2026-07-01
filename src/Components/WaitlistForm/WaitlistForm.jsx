import { Briefcase, Building, Mail, Phone, User } from 'lucide-react';
import React, { useState } from 'react'

const WaitlistForm = () => {
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        company: '',
        jobTitle: '',
    });

    // Global Change Handler for Lead Form
    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        setIsSubmitted(true);
    };

    const formFields = [
        { label: 'First Name', name: 'firstName', type: 'text', icon: User, placeholder: 'John' },
        { label: 'Last Name', name: 'lastName', type: 'text', icon: User, placeholder: 'Doe' },
        { label: 'Business Email', name: 'email', type: 'email', icon: Mail, placeholder: 'john@company.com' },
        { label: 'Phone Number', name: 'phone', type: 'tel', icon: Phone, placeholder: '+1 (555) 000-0000' },
        { label: 'Company Name', name: 'company', type: 'text', icon: Building, placeholder: 'Acme Corp' },
        { label: 'Job Title', name: 'jobTitle', type: 'text', icon: Briefcase, placeholder: 'Marketing Manager' },
    ];

    return (
        <section id='waitlistForm' className="bg-slate-50 w-full py-16 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center border-t border-slate-200/50" >
            <div className="w-full max-w-xl text-center mb-8">
                <h5 className="text-[2.75rem] max-md:text-[2rem] font-bold text-slate-900 tracking-tight">
                    Be among the first to run a campaign with Lancer.
                </h5>
                <p className="mt-2 text-sm text-slate-500 max-w-md mx-auto">
                    Fill out your details below and our campaign strategy team will reach out to schedule your pilot onboarding.
                </p>
            </div>

            <div className="w-full max-w-xl bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-100 text-left">
                {isSubmitted ? (
                    <div className="text-center py-10">
                        <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Check size={24} />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">You're on the list!</h3>
                        <p className="text-slate-500 text-xs mt-1">Thank you for your interest. Our team will contact you shortly.</p>
                    </div>
                ) : (
                    <form onSubmit={handleFormSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {formFields.map((field) => {
                                const FieldIcon = field.icon;
                                return (
                                    <div key={field.name} className="flex flex-col space-y-1">
                                        <label htmlFor={field.name} className="text-xs font-semibold text-slate-700">{field.label}</label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                                                <FieldIcon size={15} />
                                            </div>
                                            <input
                                                type={field.type}
                                                id={field.name}
                                                name={field.name}
                                                value={formData[field.name]}
                                                onChange={handleFormChange}
                                                placeholder={field.placeholder}
                                                required
                                                className="w-full pl-9 pr-3 py-2 bg-white text-slate-900 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-slate-300"
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        <button type="submit" className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2.5 px-4 rounded-lg shadow-sm transition-colors duration-200 outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                            Reserve my spot
                        </button>
                        <p className="text-[10px] text-center text-slate-400 mt-3">By submitting, you agree to our Terms of Service and Privacy Policy.</p>
                    </form>
                )}
            </div>
        </section >
    )
}

export default WaitlistForm
