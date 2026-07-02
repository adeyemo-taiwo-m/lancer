import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Logo from '../../assets/Images/SVG/Flogo2.svg';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);

 

  // Handle scroll to change navbar background
  useEffect(() => {
    const handleScroll = () => {
      // Change this value to match your hero section height
      // Typically around 80vh or adjust based on your design
      const heroHeight = window.innerHeight * 0.8;

      if (window.scrollY > heroHeight) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);

    // Check initial scroll position
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  

  return (
    <>
      {/* Main Navbar */}
      <div
        className={`w-full py-4 md:py-4 lg:py-6 px-3 md:px-6 lg:px-8 top-0 left-0 z-40 third-font fixed transition-all duration-300 shadow-sm ${isScrolled
            ? 'bg-white shadow-md'
            : 'bg-transparent'
          }`}
      >
        <nav className='flex flex-row justify-between h-full items-center relative '>
          {/* Logo (Left) */}
          <div className='absolute text-cta flex flex-row items-center justify-center'>
            <img src={Logo} className='h-28 md:h-35' alt="" />
          </div>

          {/* Call to Action (Right) - Hidden on mobile, shown on large screens */}
          <div className='flex flex-row gap-2 w-full'>
            <div className='hidden lg:flex justify-end items-center w-full'>
              <Link to='#waitlistForm'>
                <button className='py-2 px-6 bg-[#2255D7] rounded-md text-[16px] font-medium text-white hover:bg-[#1447e6] transition-colors duration-300 cursor-pointer'>
                  Join the waitlist
                </button>
              </Link>
            </div>
          </div>
        </nav>
      </div>
    </>
  );
};

export default Navbar;