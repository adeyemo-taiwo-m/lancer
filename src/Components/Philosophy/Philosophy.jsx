import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, VideoIcon } from 'lucide-react';
import Infrastructure from '../../assets/Images/PNG/infrastructure.png'
import Office from '../../assets/Images/PNG/office-box.png'
import Education from '../../assets/Images/PNG/education.png'
import Book from '../../assets/Images/PNG/book.png'
import Box from '../../assets/Images/PNG/box.png'
import Announcement from '../../assets/Images/PNG/announcement.png'
import Code from '../../assets/Images/PNG/code.png'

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
    { src: Code, alt: 'Code', context: 'SaaS' },
    { src: Announcement, alt: 'Announcement', context: 'Marketing agencies' },
    { src: Education, alt: 'Education', context: 'EdTech' },
    { src: Office, alt: 'Office-box', context: 'Consultancies' },
    { src: Infrastructure, alt: 'Infrastructure', context: 'Media houses' },
    { src: Book, alt: 'Book', context: 'Educational Institution' },
    { src: Box, alt: 'Box', context: 'Ecommerce' },
  ];

  return (
    <div className={`bg-[#E5E3DD80] third-font py-6 sm:py-2 md:py-10 lg:py-8 flex flex-col justify-center items-center px-4 sm:px-6 md:px-8 overflow-hidden w-full `}>      
      <div className="flex flex-col gap-4 w-full">
        <p className='text-center text-sm mb-[10px]'>Built for digital enterprises leads and team</p>
        <div className='flex gap-[20px] overflow-x-scroll w-full md:justify-center items-center md:overflow-hidden'>
          {logos.map((l, index)=> {
            return <div key={index} className='flex flex-col gap-2 items-center text-sm flex-shrink-0'>
              <img className='w-[50px] h-[50px]' src={l.src} alt={l.alt} />
              <span className='text-xs'>{l.context}</span>
            </div>
          })}
        </div>
      </div>
      
    </div>

  );
};
 
export default Philosophy;