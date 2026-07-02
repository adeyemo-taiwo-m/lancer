import one from '../../assets/Images/PNG/one.png'
import two from '../../assets/Images/PNG/two.png'
import three from '../../assets/Images/PNG/three.png'
import onboarding from '../../assets/Images/PNG/onboarding.png'
import plain from '../../assets/Images/PNG/plain-chat.png'
import client from '../../assets/Images/PNG/client-display.png'


const onboaardingArray = [
    {src: one, id: 1, title: 'Research with the Client Assistant', context: 'Upload your brief, competitor report, customer persona data and connected tool data (HubSpot, GA4) into the client assistant and just sit back and let the AI craft the right output in a moment.'},
    {src: two, id: 2, title: 'Plan in chat. Confirm Project', context: 'Review the proposed scope. Roles, milestones and deliverables. Approve it and your project manager’s agent opens the projects, assigns tasks and tracks everything,'},
    {src: three, id: 3, title: 'Onboard the team and run delivery.', context: 'Add your workers through invite, need freelancer? Your interview agent evaluates freelancers from lancer talent pool, scores for skills and cultural fit and returns a shortlist. You hire the right person without running a side-project for it. '},
]

const images = [client, plain, onboarding]

const Research = () => {
  return (
    <div className="flex flex-col gap-4 w-full relative p-6 bg-[#F9FAFB]">
        <div className='max-w-[1580px] m-auto w-full'>
            <div className='mb-[30px]'>
                <h4 className="font-bold text-4xl text-center">Every part of the process <br /> connected as you know.</h4>
            </div>
                {onboaardingArray.map((o, index)=>{
                    return <div key={index} className={`flex gap-4 justify-between items-start md:flex-nowrap flex-wrap p-4 ${o.id === 2 ? 'flex-row-reverse' : 'flex-row'}`}>
                            <div key={index} className="flex flex-col justify-between gap-4">
                                <div>
                                    <img src={o.src} alt="logo" className='object-cover w-[30px]' />
                                </div>
                                <div>
                                    <span className='font-bold text-xl'>{o.title}</span>
                                    <p className='text-sm w-full max-w-[500px] text-[#6B6B66]'>{o.context}</p>
                                </div>
                            </div>
                            <div className='overflow-hidden '>
                                <img src={images[index]} className='object-cover w-[600px] ' alt="images" />
                            </div>
                    </div>
                })}

        </div>
    </div>
  )
}

export default Research