


const Modal = ({open, onClose, modalTitle, children}) => {
  return <>
   { open && 
    <div className='w-[100vw] h-[100vh] z-50 bg-[#00000066] fixed top-0 left-0 '>
         <div className='max-w-[600px] w-full m-auto z-60 bg-[white] rounded-xl translate-y-[10%] py-6'>
            <div className='flex justify-between px-4 items-center border-b border-gray-200'>
                <h4>{modalTitle}</h4>
                <span className="inline-flex items-center cursor-pointer" onClick={()=> onClose(open)}>X</span>
            </div>

            <div>{children}</div>
        </div>
     </div>
    }
  </>
  
}

export default Modal