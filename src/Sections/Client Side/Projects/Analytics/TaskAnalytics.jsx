
const TaskAnalytics = ({taskPercentage}) => {
  return (
    <div className="flex justify-between gap-4 p-4">
        <div className="border border-gray-200 rounded-t-lg flex-auto">
            <div className="border-b border-gray-200 p-6 flex flex-col gap-4">
                <h2 className="text-lg font-semibold text-gray-900 mb-2">Task Distribution</h2>
                <p className="text-sm text-gray-500">Workload allocation across talents</p>
            </div>
        </div>
        <div className="rounded-md p-4 w-4 flex-auto" style={{background: '#2255D7', color: '#ffffff'}}>
            <p className="font-medium extralight text-xs mb-4">Total project Progress</p>
            <h2 style={{fontSize: '24.76px', fontWeight: 'bold'}}> {taskPercentage}% 
                <small className="text-xs font-extralight" > on track</small>
            </h2>
            <div className="w-full mt-4 rounded-full h-2 mb-2" style={{background: '#115E5980'}}>
                <div className="bg-white h-2 rounded-full transition-all duration-500" style={{ width: `${taskPercentage}%`}}></div>
            </div>
        </div>
    </div>
  )
}

export default TaskAnalytics