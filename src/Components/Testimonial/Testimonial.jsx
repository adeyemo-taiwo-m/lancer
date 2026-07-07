import { Settings, ChartNoAxesColumn, Activity } from 'lucide-react';
import { useEffect, useState } from 'react'
import operations from '../../assets/Images/PNG/operations.png'
import projectM from '../../assets/Images/PNG/project-manager.png'
import leader from '../../assets/Images/PNG/leader.png'

const Testimonial = () => {
    const [testimonialIndex, setTestimonialIndex] = useState(0);
    const testimonials = [
        { id: 1, quote: "Gain total visibility over pipeline, team capacity, and revenue growth. Leverage live metrics to steer your business with absolute clarity.", name: "Leadership", icon: Activity, avatar: leader },
        { id: 2, quote: "Eliminate data silos and fragmented tools. Unify project workflows, resource allocation, and tracking in one automated ecosystem.", name: "Operations", icon: Settings, avatar: operations },
        { id: 3, quote: "Deliver milestones on time and within scope. Streamline scheduling, automate repetitive tasks, and keep your execution flawless.", name: "Project Managers", icon: ChartNoAxesColumn, avatar: projectM }
    ];


    useEffect(()=>{
        const timer = setInterval(() => {
            setTestimonialIndex(prevIndex => (prevIndex + 1) % testimonials.length);
        }, 3000);

        return ()=>{clearInterval(timer)}
    }, [])
    //This is actually duplicated for smotth animation
    const scrollElements = [...testimonials, ...testimonials];



    return (
        <section className="relative w-full bg-white py-20 px-4 sm:px-6 lg:px-8 overflow-hidden" >
            
           <div className='flex flex-col gap-2 items-center mb-[64px]'>
                <h4 className="font-bold text-4xl text-center">A platform built for everyone on the team</h4>
                <p className='text-center text-[20px] opacity-70 font-[400]'>Tailored for every role. Built for total alignment. Lancer unifies your <br /> team, operations, and projects in one seamless space.</p>
           </div>
           <div className='max-w-[1580px] m-auto w-full overflow-hidden'>
                <div className="flex items-cener gap-4 w-max flow">
                    {scrollElements.map((s, index)=>{
                        return <div key={index} className='overflow-hidden rounded-xl bg-black text-white w-[351px] shrink-0'>
                            <div className="relative">
                                <img className='w-full object-cover' src={s.avatar} alt={'testimonialImg'} />
                                <div className='p-4 flex flex-col gap-2'>
                                    <div className="flex gap-2 items-center justify-start">
                                        <span><s.icon  size={18}/></span>
                                        <strong>{s.name}</strong>
                                    </div>
                                    <p className='text-sm opacity-50'>{s.quote}</p>
                                </div>
                            </div>
                            
                        </div>
                    })}
                </div>
           </div>
        </section >
    )
}

export default Testimonial
