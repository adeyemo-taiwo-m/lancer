import { X, Check } from "lucide-react";

const LancerBanner = () => {
    const withOutLancer = [
        {
            description: "Campaigns stall at handoff between strategy and execution",
        },
        {
            description: "You hire a freelancer and end up managing them across three apps",
        },
        {
            description: "Your best brief sits in someone's inbox while the deadline closes in",
           
        },
        {
            description: "You spend Friday chasing status updates instead of improving work"
        },
        {
            description: "Status updates require a meeting or chase message"
        },
        {
            description: "The post-mortem reveals what everyone already knew — the process broke down"
        }
    ];

    const withLancer = [
        {
            description: "You start Monday with a structured brief, assigned tasks, and clear milestones",
        },
        {
            description: "Freelancers are vetted, onboarded, and coordinated inside your workspace",
        },
        {
            description: "Blockers are identified before they become problems",
           
        },
        {
            description: "Your AI team flags blockers before they become problems"
        },
        {
            description: "SEvery stakeholder sees real-time progress — no update meeting needed"
        },
        {
            description: "Each campaign makes the next one faster — your process compounds"
        }
    ];

   

    return (
        <div className="relative flex flex-col bg-white items-center w-full py-8 sm:py-10 md:py-12 lg:py-12 px-4 sm:px-6 md:px-8 third-font overflow-hidden">
            <h4 className="font-bold text-2xl">
                See what changes with us.
            </h4>
            <div className="border border-transparent rounded-xl overflow-hidden flex mt-[20px] flex-wrap justify-center">
                <div className="bg-[#FEF2F24D] text-red-400 border-r border-r-gray-200 p-4">
                    <div className="flex gap-4 justify-start items-center font-bold">
                        <span className="w-[30px] h-[30px] flex items-center justify-center rounded-full bg-[#FEE2E2]">
                            <X  size={18} className="bg-[#FEE2E2] z-1"/>
                        </span>
                        <span className="text-[#7F1D1D]">Without Lancer</span>
                    </div>
                    <div className="flex flex-col gap-2 items-start justify-start px-4 py-2">
                        {withOutLancer.map((w, index)=>{
                            return <div className="flex items-center gap-4 max-w-[400px] w-full text-sm p-2" key={index}>
                                <X size={15} />
                                <p>{w.description}</p>
                            </div>
                        })}
                    </div>
                </div>
                <div className="bg-[#4F46E50D] p-4">
                    <div className="flex gap-4 justify-start items-center font-bold">
                        <span className="w-[30px] h-[30px] flex items-center justify-center rounded-full bg-[#4F46E5] text-white">
                            <Check  size={18} className="bg-[#4F46E5] z-1"/>
                        </span>
                        <span className="font-bold text-[#4F46E5]">With Lancer</span>
                    </div>
                    <div className="flex flex-col gap-2 items-start justify-start px-4 py-2">
                        {withOutLancer.map((w, index)=>{
                            return <div className="flex items-center gap-4 max-w-[400px] w-full text-sm p-2" key={index}>
                                <Check size={15} className="text-[#4F46E5]" />
                                <p>{w.description}</p>
                            </div>
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LancerBanner;