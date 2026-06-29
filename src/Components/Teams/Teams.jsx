import doc from '../../assets/Images/PNG/doc-bg.png'
import people from '../../assets/Images/PNG/people-bg.png'
import real from '../../assets/Images/PNG/real-time.png'
import workspace from '../../assets/Images/PNG/workspace.png'
import recruit from '../../assets/Images/PNG/recruit.png'
import research from '../../assets/Images/PNG/research.png'
const templates = [
    {src: doc, title: 'Contract templates with SOPs', context: 'Freelancers set up reusable templates with custom intake forms and Standard Operating Procedures, so every engagement starts right.'},
    {src: real, title: 'Real-time campaign analytics', context: 'Your Project Manager Agent tracks milestones, surfaces delays early, and advises on resource allocation, all in one workspace.'},
    {src: people, title: 'On-platform talent network', context: 'Access vetted marketing and sales specialists. Hire on one-off contracts without leaving your workspace or rebuilding context.'},
    {src: workspace, title: 'One workspace for every role', context: 'Clients, internal team members, and freelancers all work from the same connected space. No tool switching. No version confusion.'},
    {src: recruit, title: 'Recurrent process management', context: 'Built for campaigns that run on cycles. Set up your process once, and Lancer helps you execute it better every time.'},
    {src: research, title: 'Intelligent research synthesis', context: 'Your Client Assistant pulls market data, analyses competitors, and generates structured reports, so insight becomes action, not a backlog.'},
]
const Teams = () => {
  return (
    <div className="bg-white w-full flex-col flex p-6">
        <div className='w-full max-w-[1580px] m-auto '>
            <div className=" flex flex-col gap-4 justify-start pb-2 mb-3">
                <h4 className="font-bold text-4xl">Built for the whole team</h4>
                <p className='text-sm'>Whether you're a solo consultant managing five clients or a team <br />
                    running multiple campaigns in parallel, Lancer scales to your reality.
                </p>
            </div>
            <div className="grid md:grid-cols-3 grid-cols-1 sm:grid-cols-2 gap-4">
                {templates.map((t, index)=>{
                    return <div key={index} className='flex flex-col gap-4 justify-start bg-[#FBFBFA] border border-gray-200 rounded-xl p-4'>
                        <img src={t.src} alt="icons" className='w-[30px] h-[30px] object-cover' />
                        <span className='font-bold text-2xl'>{t.title}</span>
                        <p className="text-sm">{t.context}</p>
                    </div>
                })}
            </div>

        </div>
    </div>
  )
}

export default Teams