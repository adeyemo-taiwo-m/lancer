const marketingArray = ['Marketing & sales', 'HR & Recruitment', 'Product', 'IT & Operations', 'Finance', 'Customer Support']
const Marketing = () => {
  return (
    <div className="bg-[#0E0E10] w-full relative flex flex-col justify-center items-center text-white">
        <div className="font-bold">
            <h4 className="text-2xl">Marketing is where we start.</h4>
        </div>
        <p>Recurring business processes follow the same structure across every function <br />
            — research, planning, coordination, and delivery. Lancer is built to run all of them.</p>
            <div className="flex items-center gap-4">
                {
                    marketingArray.map((m, index)=>{
                        return <div key={index} className="rounded-full bg-transparent">
                            {m}
                        </div>
                    })
                }
            </div>
    </div>
  )
}

export default Marketing