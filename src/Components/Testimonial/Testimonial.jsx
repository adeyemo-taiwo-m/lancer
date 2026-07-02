import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { useEffect, useState } from 'react'

const Testimonial = () => {
    const [testimonialIndex, setTestimonialIndex] = useState(0);
    const testimonials = [
        { id: 1, rating: 5, quote: "The brief was written, the project was structured, and the freelancer was vetted, all before I had my second coffee.", name: "Joshua Folorunsho", role: "Oxgital Co-founder", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80" },
        { id: 2, rating: 5, quote: "This was exactly what the project structured, and the freelancer did an amazing job delivering the milestone early.", name: "Ola Jacobs", role: "Customer", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80" },
        { id: 3, rating: 5, quote: "Sourcing dependable specialized engineers used to take us weeks. With Lancer, we had an onboarding match finalized in under 48 hours.", name: "Sarah Jenkins", role: "VP of Product at StackSync", avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80" },
        { id: 4, rating: 5, quote: "The vetting layer is incredibly robust. The quality of candidate submissions we see now has essentially automated our top-of-funnel screening.", name: "Marcus Chen", role: "Operations Lead", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80" },
        { id: 5, rating: 5, quote: "Managing contracts, variable milestone outputs, and payouts globally under one unified dashboard feels like a superpower.", name: "Elena Rostova", role: "Founder, Bloom Studio", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80" }
    ];

    useEffect(()=>{
        const timer = setInterval(() => {
            setTestimonialIndex(prevIndex => (prevIndex + 1) % testimonials.length);
        }, 3000);

        return ()=>{clearInterval(timer)}
    }, [testimonials.length])
    //This is actually duplicated for smotth animation
    const scrollElements = [...testimonials, ...testimonials];



    return (
        <section className="relative w-full bg-white py-20 px-4 sm:px-6 lg:px-8 overflow-hidden select-none" >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[500px] h-[400px] bg-gradient-to-tr from-blue-50/40 via-indigo-50/20 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

                <div className="lg:col-span-4 flex flex-col justify-center text-left">
                    <span className="text-blue-600 text-xs font-extrabold tracking-widest uppercase mb-2">Testimonial</span>
                    <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                        We’ve built trust with our early testers
                    </h2>
                    <p className="mt-4 text-xs sm:text-sm text-slate-500 leading-relaxed">
                        Feature real-time testimonials to prove your reliability. Authentic reviews build the "High-Trust" environment needed to turn first-time visitors into customers.
                    </p>
                    {/* <div className="flex items-center gap-3 mt-6">
                        <button
                            onClick={() => setTestimonialIndex(prev => Math.max(0, prev - 1))}
                            className="w-10 h-10 rounded-full border border-slate-400 flex items-center justify-center text-slate-500 hover:bg-slate-50 outline-none disabled:opacity-40"
                            disabled={testimonialIndex === 0}
                        >
                            <ChevronLeft size={16} />
                        </button>
                        <button
                            onClick={() => setTestimonialIndex(prev => Math.min(testimonials.length - 1, prev + 1))}
                            className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white hover:bg-blue-700 shadow-sm outline-none disabled:opacity-40"
                            disabled={testimonialIndex >= testimonials.length - 1}
                        >
                            <ChevronRight size={16} />
                        </button>
                    </div> */}
                </div>

                <div className="lg:col-span-8 relative w-full overflow-hidden py-4">
                    <div
                        className="flex gap-6 w-max flow "
                    >
                        {scrollElements.map((item, index) => (
                            <div key={index} className="w-[500px] shrink-0 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between h-[230px]">
                                <div>
                                    <div className="flex items-center gap-0.5 mb-4">
                                        {[...Array(item.rating)].map((_, i) => (
                                            <Star key={i} size={14} className="fill-amber-400 text-amber-400" />
                                        ))}
                                    </div>
                                    <p className="text-slate-700 text-xs sm:text-sm leading-relaxed line-clamp-4">"{item.quote}"</p>
                                </div>
                                <div className="flex items-center gap-3 mt-4">
                                    <img src={item.avatar} alt={item.name} className="w-9 h-9 rounded-full object-cover border border-slate-100" />
                                    <div>
                                        <h4 className="text-xs font-bold text-slate-900 leading-none">{item.name}</h4>
                                        <p className="text-[11px] text-slate-400 mt-1">{item.role}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                        <div className="ellipses w-full relative bg-white z-30 ">
                            <span className='bg-[#2255D7] h-[130px] w-[130px] absolute bottom-[100%] right-[18%] blur-3xl rounded-full'></span>
                        </div>
                </div>

            </div>
        </section >
    )
}

export default Testimonial
