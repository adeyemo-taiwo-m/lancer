import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import code from '../../assets/Images/PNG/code-sample.png';
import bg from '../../assets/Images/background.jpg';

const projectContextList = ['Projects', 'Campaign', 'Product'];

const Hero = ({ onExplore }) => {

  const [index, setIndex] = useState(0);
  const [mouseMove, setMouseMove] = useState(false);

  const navigate = useNavigate()
  let timer;

  useEffect(() => {
    //function run every 6 seconds
    timer = setInterval(() => {
      setIndex(prev => (prev + 1) % projectContextList.length);
    }, 6000);
    return () => {
      clearTimeout(timer);
    }
  }, [projectContextList.length])

  return (
    <div
      // style={{backgroundImage: `url(${bg})`}}
      className={`hero-container third-font w-full min-h-[70vh] sm:min-h-[75vh] lg:min-h-[80vh] flex flex-col lg:flex-row justify-center items-center z-1 pt-16 sm:pt-20 md:pt-24 lg:pt-32 px-4 sm:px-6 md:px-8 lg:px-20 pb-8 sm:pb-12 md:pb-16 lg:pb-16 bg-white relative overflow-hidden bg-no-repeat bg-cover bg-size-[auto_100px]`}
    >
      <div className="flex flex-col items-center justify-center gap-4">
        <h1
          className='text-center text-4xl md:text-6xl font-semibold animation-text duration-600 '
        >Plan, Staff, And Deliver <br /> Every
          <span className='animate-pulse bg-gradient-to-r from-blue-600 to-blue-600 bg-clip-text text-transparent'> {projectContextList[index]}</span> <br /> In One Workspace.</h1>
        <p className='text-xl md:text-sm text-center'>One workspace for every step. Research, plan, coordinate, and staff your
          <br /> campaigns from brief to delivery — without the usual fiction.</p>
        <button
          onMouseOver={() => setMouseMove(true)}
          onMouseLeave={() => setMouseMove(false)}
          className='flex items-center gap-2 cursor-pointer
            text-white bg-blue-500 p-4 
            rounded-lg border border-transparent'
        >Join the waitlist <ArrowRight
            className={`${mouseMove ? 'translate-x-[5px]' : 'translate-x-0'} animation-translate duration-200`} size={15} /> </button>
        <div>
          <img className='object-cover w-full cursor-not-allowed animation-scale duration-200 scale-[90%] hover:scale-[95%]' src={code} alt="Ai-code" />
        </div>
        {/* link to #waitlistForm */}
      </div>
    </div>
  );
};

export default Hero;