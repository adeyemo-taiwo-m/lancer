import React from "react"


const TableComponent = ({tableHeadList, tableBodyList, onTableRowClicked}) => {

    // note the tableHeadList must have
    //  columnLabel, render function that returns what table colum should look like make use of TaskManagementComponent as a reference to how it should be used.
    // tableBodyList should be a data passed from an API call.
    //onTableRowClicked is an event that fires on each td clicked, and it passes the id of the data table.
  return (
    <div className='overflow-auto p-4'>
        <table className='w-full'>
            <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                    {tableHeadList?.map((tableHead, index)=>{
                        return <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 tracking-wider" key={index}>{tableHead?.columnLabel}</th>
                    })}
                </tr>
            </thead>
            <tbody>
                {tableBodyList?.map((cells, index)=>{
                    return <tr className="hover:bg-gray-50 transition-colors" key={index}>
                        {tableHeadList.map((cell, idx) =>{
                                return <React.Fragment key={cell?.id}>
                                       {tableBodyList && <td key={cell?.id} className="px-6 py-4" onClick={()=>onTableRowClicked(cells)}>{cell.render(cells)}</td>}
                                       {tableBodyList.length === 0 && <td key={idx} colSpan="6" className="px-6 py-12 text-center text-gray-500">No tasks found</td>}
                                </React.Fragment>
                            }
                        )}
                    </tr>
                })}
                <tr>
                </tr>
            </tbody>
        </table>
    </div>
  )
}

export default TableComponent