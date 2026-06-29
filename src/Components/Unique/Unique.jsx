import React from 'react';
import { motion } from 'framer-motion';
import Document from '../../assets/Images/PNG/document.png';
import Check from '../../assets/Images/PNG/check.png';
import People from '../../assets/Images/PNG/people.png';
import Trends from '../../assets/Images/PNG/trends.png';

const marketingPlan = [
  {src: Document, alt: 'document', context: 'Brief in Notion', text: 'Last Updted 3 days ago'},
  {src: Check, alt: 'check', context: 'Task in Asana', text: '2 overdue items'},
  {src: People, alt: 'people', context: 'Hiring in DMs', text: '8 unread messages'},
  {src: Trends, alt: 'trends', context: 'Campaign status', text: 'Unknown'},
]
const Unique = () => {
  return (
    <main className="bg-transparent
     h-auto lg:h-auto items-center justify-center flex flex-col pt-6 sm:pt-9 px-4 max-w-[1050px] m-auto pb-[20px]">
      <div className="flex gap-4 items-center justify-between w-full">
        <div className='flex flex-col gap-2 items-start justify-start w-full'>
          <h4 className='font-bold text-4xl'>
            Marketing campaigns <br /> are built by teams, <br /> not individuals
          </h4>
          <p>
            Because campaigns are critical to business—and right <br /> now, so many teams are bending backwards trying to <br /> make it all work.
             <span className='text-red-500 line-through'> Slack threads.  Spreadsheets. <br />
            Missed handoffs. </span> 
          </p>
          <span className='font-bold'>One workspace changes that.</span>
        </div>
        <div className='w-full'>
          <div className='grid grid-cols-2 gap-4'>
              {
                marketingPlan.map((m, index)=>{
                  return <div key={index} 
                    className={`flex flex-col gap-3 
                    justify-start shadow-lg rounded-lg bg-white 
                    border border-transparent w-full p-4
                    ${(m.alt === 'check' || m.alt === 'trends') ? 'h-[120px] mt-auto' : 'h-[150px]' }`}>
                    <img className='w-[30px] h-[30px]' src={m.src} alt={m.alt} />
                    <span className='text-sm font-bold'>{m.context}</span>
                    <p className='text-xs text-[#6B7280]'>{m.text}</p>
                  </div>
                })
              }
          </div>
        </div>
      </div>
    </main>
  );
};

export default Unique;