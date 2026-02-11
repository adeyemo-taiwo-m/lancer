import React from 'react'

const TableComponent = ({tableHeadList, tableBodyList}) => {
  return (
    <div className='overflow-auto p-4'>
        <table className='w-full'>
            <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                    {tableHeadList?.map((tableHead, index)=>{
                        return <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 tracking-wider" key={index}>{tableHead}</th>
                    })}
                </tr>
            </thead>
            <tbody>
                {tableBodyList?.map((cells, index)=>{
                    return <tr className="hover:bg-gray-50 transition-colors" key={index}>
                        {tableHeadList?.map((cell, index)=>{
                            let c = cell.toLowerCase();
                            let milestone;
                            if(c === 'milestone'){
                                milestone = cells[c];
                                milestone = milestone.split(':')[1];
                            }
                            return <td className={`px-6 py-4 `} key={index}>
                                {(c === 'due date' || c == 'progress' ) && <span className={``}>{cells[c]}</span>}
                                {c === 'milestone' && <span className={``}>{milestone}</span>}
                                {c === 'status' && <span className={`rounded-full p-1 px-4 ${cells[c]=== 'on-track' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700' }`}>{cells[c]}</span>}
                                
                            </td>
                        })}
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