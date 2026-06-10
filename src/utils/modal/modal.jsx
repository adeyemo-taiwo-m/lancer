
const Modal = ({open, onClose, modalTitle, modalSubTitle, children, modalFooterBtn, handleAction, type, disableFooterBtn}) => {
  //onclose recievs a parameter that must be negated to close the modal from outside
  return <>
   { open && 
    <div className='w-[100vw] h-[100vh] z-50 bg-[#00000066] fixed top-0 left-0 '>
         <div className='max-w-[600px] w-full m-auto z-60 bg-[white] rounded-xl translate-y-[10%] py-6'>
          {/* modal header */}
            <div className='flex justify-between px-4 items-center border-b border-gray-200'>
              <div className="py-2">
                <h4 className="text-lg font-semibold">{modalTitle}</h4>
                <p className="mb-2">{modalSubTitle ?? ''}</p>
              </div>
                <span className="inline-flex items-center cursor-pointer" onClick={()=> onClose(open)}>X</span>
            </div>
            {/* modal body */}
            <div className={type !== 'm' ? 'h-[350px] overflow-y-auto' : ''}>{children}</div>
            {/* modal footer */}
            <div className="modal-footer px-4 py-4 flex justify-end gap-2 border-t border-gray-200 mt-5">
              <button className="rounded-lg bg-white text-gray-700 border border-transparent px-4 py-2 cursor-pointer" onClick={()=>onClose(open)}>Cancel</button>
             { modalFooterBtn && 
              <button disabled={disableFooterBtn}
               className="rounded-lg bg-blue-600 text-white border 
                border-transparent px-4 py-2 cursor-pointer 
                disabled:cursor-not-allowed disabled:opacity-50 
                transition-all duration-200" 
                onClick={handleAction}>{modalFooterBtn}</button>}
            </div>
        </div>
     </div>
    }
  </>
  
}

export default Modal