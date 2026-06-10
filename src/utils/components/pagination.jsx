
import { ChevronRight, ChevronLeft } from "lucide-react"

const Pagination = ({totalPages, perPage, currentPage, onNext, onPrevious, onPageSizeChange }) => {

    const sizes = [
        {pageSize: 10, id: 1},
        {pageSize: 20, id: 2},
        {pageSize: 30, id: 3},
    ]

    const totalItems = Math.ceil(totalPages / perPage);
    const start = totalPages === 0 ? 0 : (currentPage - 1) * perPage + 1;
    const end = Math.min(currentPage * perPage, totalPages);

    const handleNextPage = ()=>{
        if(currentPage < totalItems){
            onNext(currentPage + 1)
        }
    }

    const handlePrevPage = ()=>{
        if(currentPage > 1){
            onPrevious(currentPage - 1);
        }
    }

    const handlePagesizeChange = (pageSize)=>{
        onPageSizeChange(pageSize)
    }


  return (
    <div className='flex justify-between items-center px-2 py-2 text-xs text-gray-500'>
        <div>Showing {start} - {end} of {totalItems} pageSize:   
            <select name="size" id="size" onChange={(e)=> {
                handlePagesizeChange(e.target.value)
            }} className="rounded-lg px-2 py-1 bg-blue-500 ml-1 text-white border border-transparent cursor-pointer" >
                {sizes.map((s)=> {
                    return <option key={s.id} value={s.pageSize}>{s.pageSize}</option>
                }
                )}
            </select>

        </div>
        <div className='flex gap-2 items-center'>
            { currentPage > 1 && <button onClick={handlePrevPage} className="rounded-lg px-3 py-1 bg-blue-500 text-white border border-transparent cursor-pointer"><ChevronLeft size={15} /></button>}
            <span>{currentPage}</span>
            { currentPage !== totalItems && <button onClick={handleNextPage} className="rounded-lg px-3 py-1 bg-blue-500 text-white border border-transparent cursor-pointer"><ChevronRight size={15} /></button>}
        </div>
    </div>
  )
}

export default Pagination