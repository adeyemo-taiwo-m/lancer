import { Cpu, Headphones, Layers, Megaphone, Users, Wallet } from "lucide-react";

const Marketing = () => {

    const marketingArray = [
        { name: 'Marketing & Sales', icon: Megaphone },
        { name: 'HR & Recruitment', icon: Users },
        { name: 'Product', icon: Layers },
        { name: 'IT & Operations', icon: Cpu },
        { name: 'Finance', icon: Wallet },
        { name: 'Customer Support', icon: Headphones },
    ];

    return (
        <section section className="bg-[#0A0A0A] w-full text-[#999999] flex flex-col items-center justify-center py-20 px-4 sm:px-6 lg:px-8 select-none" >
            <div className="max-w-4xl mx-auto flex flex-col items-center text-center">
                <div className="mb-6 relative flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-b from-[#2E2E2E] to-[#141414] border border-[#2E2E2E] p-1 flex items-center justify-center shadow-xl">
                        <div className="w-full h-full rounded-full bg-neutral-800 flex items-center justify-center">
                            <div className="w-5 h-5 rounded-full bg-neutral-500 mt-1" />
                        </div>
                    </div>
                    <div className="absolute inset-0 bg-white/5 blur-xl rounded-full -z-10" />
                </div>

                <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight">
                    Marketing is where we start.
                </h2>
                <h3 className="text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#444] leading-tight mt-1">
                    Operations is where we're going.
                </h3>

                <p className="mt-6 text-xs sm:text-sm text-[#8A8A8A] max-w-2xl leading-relaxed">
                    Recurring business processes follow the same structure across every function — research, planning, coordination, and delivery. Lancer is built to run all of them.
                </p>

                <div className="mt-10 flex flex-wrap justify-center gap-2 max-w-3xl">
                    {marketingArray.map((func) => {
                        const TabIcon = func.icon;
                        const isActive = true; //activeTab === func.name;
                        return (
                            <button
                                key={func.name}
                                onClick={() => setActiveTab(func.name)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-medium transition-all duration-200 outline-none ${isActive
                                    ? 'bg-[#161616] border-[#333333] text-white'
                                    : 'bg-transparent border-[#1C1C1C] text-[#555555] hover:border-[#2A2A2A] hover:text-[#A3A3A3]'
                                    }`}
                            >
                                <TabIcon size={13} className={isActive ? 'text-blue-400' : 'text-current'} />
                                {func.name}
                            </button>
                        );
                    })}
                </div>
            </div>
        </section >
    )
}

export default Marketing