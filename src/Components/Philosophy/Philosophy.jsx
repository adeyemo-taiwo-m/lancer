import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Box, Briefcase, CheckCircle, Code2, GraduationCap, Megaphone, Newspaper, VideoIcon } from 'lucide-react';
// import Infrastructure from '../../assets/Images/PNG/infrastructure.png'
// import Office from '../../assets/Images/PNG/office-box.png'
// import Education from '../../assets/Images/PNG/education.png'
// import Book from '../../assets/Images/PNG/book.png'
// import Box from '../../assets/Images/PNG/box.png'
// import Announcement from '../../assets/Images/PNG/announcement.png'
// import Code from '../../assets/Images/PNG/code.png'

const Philosophy = () => {
  const [isMobile, setIsMobile] = useState(false);

  // Handle responsive state based on screen width
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Array of logos
  const logos = [
    { id: 1, label: "SaaS", icon: Code2 },
    { id: 2, label: "Marketing Agencies", icon: Megaphone },
    { id: 3, label: "EdTech", icon: GraduationCap },
    { id: 4, label: "Consultancies", icon: Briefcase },
    { id: 5, label: "Media Houses", icon: Newspaper },
    { id: 6, label: "Educational Institutions", icon: BookOpen },
    { id: 7, label: "Ecommerce", icon: Box },
  ];

  return (
    <section section className="w-full py-10 border-y border-slate-200/60 bg-[#F4F2EC]/40 px-4 sm:px-6 lg:px-8" >
      <div className="max-w-6xl mx-auto flex flex-col gap-6 text-center">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Built for digital enterprise leads and teams
        </h3>
        <div className="flex items-center justify-center gap-x-10 gap-y-6 flex-wrap pb-2">
          {logos.map(({ id, label, icon: Icon }) => (
            <div key={id} className="flex flex-col items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors">
              <div className="flex items-center justify-center bg-white p-2 rounded-full border border-slate-200 shadow-sm shrink-0">
                <Icon size={18} />
              </div>
              <p className="text-sm font-semibold tracking-tight">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section >

  );
};

export default Philosophy;