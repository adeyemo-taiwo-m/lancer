
import { Linkedin, Twitter, Instagram } from 'lucide-react';
import lancerLogo from '../../assets/Images/PNG/lancer-logo.png'

const socials = [
  {id: 1, img: <Linkedin/>},
  {id: 2, img: <Twitter/>},
  {id: 3, img: <Instagram/>},
]
const Footer = () => {
  return (
    <footer className="text-sm bg-[#F9FAFB] w-full">
      <div className='bg-[#F9FAFB] text-[#0E0E10] flex flex-wrap gap-4 h-[100px] justify-between items-center max-w-[1152px] m-auto third-font px-4 py-6'>
        <div className='flex gap-2 items-center'> <img src={lancerLogo} alt="lancerLogo" className='w-[30px] h-[30px]' /> <span className='text-2xl font-bold'>Lancer</span></div>
        <div className='flex gap-4 items-center'>
          {socials.map((s)=>{
            return <span key={s.id}>{s.img}</span>
          })}
        </div>
        <div>© 2026 Lancer. All rights reserved.</div> 
      </div>
    </footer>
  );
};

export default Footer