import React from "react"


const TableComponent = ({ tableHeadList, tableBodyList, taskId, taskInfo }) => {


    // note the tableHeadList must have
    //  columnLabel, render function that returns what table colum should look like make use of TaskManagementComponent as a reference to how it should be used.
    // tableBodyList should be a data passed from an API call.
    // taskid and taskInfo is used to show metatdata of the task
    //onTableRowClicked is an event that fires on each td clicked, and it passes the id of the data table.
    return (
        <div className='overflow-auto p-4'>
            <table className='w-full'>
                <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                        {tableHeadList?.map((tableHead, index) => {
                            return <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 tracking-wider text-nowrap" key={index}>{tableHead?.columnLabel}</th>
                        })}
                    </tr>
                </thead>
                <tbody>
                    {(!tableBodyList || tableBodyList.length === 0) && <tr>
                        <td colSpan="6" className="px-6 py-12 text-center text-gray-500">No tasks found</td>
                    </tr>}

                    {tableBodyList?.map((cells, index) => {
                        const taskMetaData = taskInfo?.find(t => t?.id === cells.id);
                        return <React.Fragment key={index}>
                            <tr className="hover:bg-gray-50 transition-colors">
                                {tableHeadList.map((cell) => (
                                    <td key={cell.id} className="px-4 py-3 ">
                                        {cell.render(cells)}
                                    </td>
                                ))}
                            </tr>
                            {/* Expanded row */}
                            {(taskId === cells.id && taskInfo && taskId) && (
                                <tr>
                                    <td
                                        colSpan={tableHeadList.length}
                                        className={`bg-gray-50 px-4 py-4 transition-all duration-300 ease-in-out ${taskId === cells.id ? 'opacity-100 max-h-[500px]' : 'opacity-0 max-h-0 overflow-hidden'} `}
                                    >
                                        <div className='rounded-xl border border-gray-200 bg-white p-6 flex items-start justify-between'>

                                            <div className='flex flex-col gap-4'>
                                                <div className='flex flex-col gap-1'>
                                                    <small className="text-gray-500">
                                                        Job Category
                                                    </small>
                                                    <span>{taskMetaData.job_category}</span>
                                                </div>

                                                <div className='flex flex-col gap-1'>
                                                    <small className="text-gray-500">
                                                        Priority
                                                    </small>
                                                    <span>{taskMetaData.priority ?? '--'}</span>
                                                </div>
                                            </div>

                                            <div className='flex flex-col gap-4'>
                                                <div className='flex flex-col gap-1'>
                                                    <small className="text-gray-500">
                                                        Review Status
                                                    </small>
                                                    <span className="inline-flex items-center gap-1">
                                                        <span className={`h-2 w-2 rounded-full ${taskMetaData.status === 'to-do' ? 'bg-blue-400 broder border-transparent' : taskMetaData !== 'in_progress' ? 'bg-yellow-400 broder border-transparent' : 'bg-green-400 broder border-transparent'}`}>
                                                        </span> {taskMetaData.status}
                                                    </span>
                                                </div>

                                                <div className='flex flex-col gap-1'>
                                                    <small className="text-gray-500">
                                                        Score
                                                    </small>
                                                    <span>95/100</span>
                                                </div>
                                            </div>

                                            <div className='flex flex-col gap-4'>
                                                <div className='flex flex-col gap-1'>
                                                    <small className="text-gray-500">
                                                        Completion Time
                                                    </small>
                                                    <span>{taskMetaData.completion_time} {taskMetaData.completion_time_unit}</span>
                                                </div>

                                                <div className='flex flex-col gap-1'>
                                                    <small className="text-gray-500">
                                                        Submission Type
                                                    </small>
                                                    <span>{taskMetaData.submission_time ?? '--'}</span>
                                                </div>
                                            </div>

                                        </div>
                                    </td>
                                </tr>
                            )}
                        </React.Fragment>
                    })}
                    <tr>
                    </tr>
                </tbody>
            </table>
        </div>
    )
}

export default TableComponent