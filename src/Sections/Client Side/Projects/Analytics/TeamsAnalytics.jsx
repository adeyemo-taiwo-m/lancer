import trend from '../../../../assets/Images/PNG/trend.png'
import checked from '../../../../assets/Images/PNG/checked.png'

const TeamsAnalytics = ({teamArray}) => {
  return (
    <div className='flex justify-between gap-8 flex-wrap p-4'>
        {teamArray?.map((team, index)=>{
            return <div key={index} className='rounded-lg team-card border border-gray-200 p-4' style={{width: '316px'}}>
                        <div className='flex justify-between items-center'>
                            <div className="flex items-center gap-2" style={{color: '#0F172A'}}>
                                <span className="rounded-full h-16 w-16 text-center p-5 font-bold" style={{backgroundColor: '#F9FAFB'}}>{team.np}</span>
                                <div className="flex flex-col">
                                    <h4 className="font-semibold">{team.firstname}{team.lastname}</h4>
                                    <small className="font-normal" style={{fontSize: '10px'}}>{team.role}</small>
                                </div>
                            </div>
                            <div className="rounded-sm p-2 px-4 text-light" style={{backgroundColor: '#F0F5FF',}}>
                                <img src={trend} alt="trend.png" style={{width: '15px', objectFit: 'contain', marginRight: '5px', display : 'inline-block'}} />
                                {team.completed}%</div>
                        </div>
                        <div className="flex justify-between mb-2">
                            <div className='flex gap-2 text-gray-400'>
                                <img src={checked} alt="" style={{width: '15px', objectFit: 'contain'}} />
                                <p>Completed</p>
                            </div>
                            <h4>{team.completed}</h4>
                        </div>
                        <div className="flex justify-between mb-2">
                            <div className='flex gap-2 text-gray-400'>
                                <img src={checked} alt="" style={{width: '15px', objectFit: 'contain'}} />
                                <p>{team.status}</p>
                            </div>
                            <h4>42</h4>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                            <div
                            className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${team.completed}%` }}
                            />
                        </div>
                    </div>
        })}
        
    </div>
  )
}

export default TeamsAnalytics