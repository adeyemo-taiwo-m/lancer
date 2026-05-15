
import { ChevronRight, ChevronLeft } from "lucide-react"

const Pagination = ({totalPages, perPage, currentPage, onNext, onPrevious }) => {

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


  return (
    <div className='flex justify-between items-center px-2 py-2'>
        <div>Showing {start} - {end} of {totalItems}</div>
        <div className='flex gap-2 items-center'>
            { currentPage > 1 && <button onClick={handlePrevPage} className="rounded-xl px-3 py-1 bg-blue-500 text-white border border-transparent cursor-pointer"><ChevronLeft /></button>}
            <span>{currentPage}</span>
            { currentPage !== totalItems && <button onClick={handleNextPage} className="rounded-xl px-3 py-1 bg-blue-500 text-white border border-transparent cursor-pointer"><ChevronRight /></button>}
        </div>
    </div>
  )
}

export default Pagination