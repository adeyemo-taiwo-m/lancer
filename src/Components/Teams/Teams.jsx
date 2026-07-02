import doc from '../../assets/Images/PNG/doc-bg.png'
import people from '../../assets/Images/PNG/people-bg.png'
import real from '../../assets/Images/PNG/real-time.png'
import workspace from '../../assets/Images/PNG/workspace.png'
import recruit from '../../assets/Images/PNG/recruit.png'
import research from '../../assets/Images/PNG/research.png'
import { BarChart3, BrainCircuit, FileText, Layout, RefreshCw, Users } from 'lucide-react'

const templates = [
    { icon: FileText, title: "Contract templates with SOPs", description: "Freelancers set up reusable templates with custom intake forms and Standard Operating Procedures, so every engagement starts right." },
    { icon: BarChart3, title: "Real-time campaign analytics", description: "Your Project Manager Agent tracks milestones, surfaces delays early, and advises on resource allocation, all in one workspace." },
    { icon: Users, title: "On-platform talent network", description: "Access vetted marketing and sales specialists. Hire on one-off contracts without leaving your workspace or rebuilding context." },
    { icon: Layout, title: "One workspace for every role", description: "Clients, internal team members, and freelancers all work from the same connected space. No tool switching. No version confusion." },
    { icon: RefreshCw, title: "Recurrent process management", description: "Built for campaigns that run on cycles. Set up your process once, and Lancer helps you execute it better every time." },
    { icon: BrainCircuit, title: "Intelligent research synthesis", description: "Your Client Assistant pulls market data, analyses competitors, and generates structured reports, so insight becomes action, not a backlog." }
];


const Teams = () => {
    return (
        <section section className="w-full py-20 bg-white px-4 sm:px-6 lg:px-8" >
            <div className="max-w-6xl mx-auto">
                <div className="text-left max-w-2xl mb-12">
                    <h3 className="font-extrabold text-3xl text-slate-900">Built for the whole team</h3>
                    <p className="text-slate-500 mt-2 text-sm sm:text-base">
                        Whether you're a solo consultant managing five clients or a team running multiple campaigns in parallel, Lancer scales to your reality.
                    </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {templates.map(({ icon: Icon, title, description }, idx) => (
                        <div key={idx} className="flex bg-slate-50/60 p-6 border border-slate-200/50 rounded-2xl text-left flex-col items-start gap-3 hover:bg-slate-50 transition-colors">
                            <span className="bg-blue-600/10 text-blue-600 p-3.5 rounded-xl block">
                                <Icon size={22} />
                            </span>
                            <h5 className="font-bold text-base text-slate-900 mt-2">{title}</h5>
                            <p className="text-sm text-slate-500 leading-relaxed">{description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section >
    )
}

export default Teams