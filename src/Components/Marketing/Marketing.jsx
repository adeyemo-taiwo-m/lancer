import { Cpu, Headphones, Layers, Megaphone, Users, Wallet } from "lucide-react";

const Marketing = () => {

    const marketingArray = [
        { name: 'Marketing & Sales' },
        { name: 'HR & Recruitment'},
        { name: 'Product' },
        { name: 'IT & Operations' },
        { name: 'Finance' },
        { name: 'Customer Support' },
    ];

    return (
        <section className="bg-[#0A0A0A] w-full text-[#999999] flex flex-col items-center justify-center py-20 px-4 sm:px-6 lg:px-8 select-none" >
            <div className="max-w-4xl mx-auto flex flex-col items-center text-center">
                <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight">
                    Marketing is where we start.
                </h2>
                <h3 className="text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#444] leading-tight mt-1">
                    Operations is where we're going.
                </h3>

                <p className="mt-6 text-1xl text-[#8A8A8A] leading-relaxed ">
                    Recurring business processes follow the same structure across every function <br /> — research, planning, coordination, and delivery. Lancer is built to run all of them.
                </p>

                <div className="mt-10 flex md:flex-nowrap flex-wrap justify-center gap-2 max-w-3xl">
                    {marketingArray.map((func) => {
                        return (
                            <button
                                key={func.name}
                                onClick={() => setActiveTab(func.name)}
                                className={`flex items-center gap-2 px-4 py-2 text-nowrap rounded-full border border-[#FFFFFF20] text-xs font-medium bg-[#FFFFFF20] opacity-60 text-white outline-none `}
                            >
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