import { useEffect, useRef, useState } from 'react'
import TableComponent from '../../utils/table/TableComponent'
import { Ellipsis, Logs, Grid3X3, Download, FolderInput, Search, Copy, Trash2 } from 'lucide-react'
import Modal from '../../utils/modal/modal'
import usePost from '../../hooks/services/usePost'
import Pagination from '../../utils/components/pagination'
import useAxiosPrivate from '../../Components/axios/useAxiosPrivate'

const FILE_UPLOAD = 'files/upload';
const FILE_URL = 'files?scope=workspace';

const ClientDocument = () => {
   
    const request = useAxiosPrivate();
    const [files, setFiles] = useState([]);
    const [isModalOpen, setModalOpen] = useState(false);
    const [actionId, setActionId] = useState(0);
    const formRef = useRef(null);
    const [formValue, setFormValue] = useState({
        scope: 'workspace',
        file: []
    });
    const [metaData, setMetaData] = useState({
        page: 1,
        per_page: 1,
        total: 1,
        pages: 1
    })
    const { postData, loading, success} = usePost();

    const fetchFileWorkspace = async(page, per_page)=>{
        const response = await request.get(`${FILE_URL}&page=${page}&per_page=${per_page}`);
        if(response.status === 200 || response.status === 201){
            setFiles(response.data.files);
            setMetaData((prev)=>{
                return{...prev, page:response.data.page, pages: response.data.pages, per_page: response.data.per_page, total: response.data.total}
            });
        }  
    }

    useEffect(()=>{
        fetchFileWorkspace(1, 10);
    },[])

    useEffect(() => {
        if (success) {
            formRef?.current?.reset();
            setModalOpen(false);
            fetchFileWorkspace(1, 10);
            setFormValue({
                scope: 'workspace',
                file: []
            });
        }
    }, [success]);

    const handleUpload=()=>{
        setModalOpen(true);
    }

    const handleModalClose = ()=>{
        setModalOpen(false)
    }

    const handleNextPage = (page)=>{
        setMetaData((prev)=>{
            return {...prev, page: page}
        })
        //call api for pagination
        fetchFileWorkspace(page, metaData.per_page)
    }

    const handlePreviousPage = (page)=>{
        setMetaData((prev)=>{
            return {...prev, page: page}
        })
        //call api for pagination
        fetchFileWorkspace(page, metaData.per_page)
    }

    const handlePageSizeChange = (size)=>{
        const updateMetaData = {
            ...metaData, per_page: size
        }
        setMetaData(updateMetaData);
        fetchFileWorkspace(updateMetaData.page, updateMetaData.per_page);
    }

    

    const handleFileUpload = (e)=> {
        e.preventDefault();
        const formData = new FormData();
        if(formValue.scope === '' || formValue.file.length === 0) return;
        for(let [key, value] of Object.entries(formValue)){
            if (key === 'file' && Array.isArray(value)) {
                const names = value[0];
                const files = value[1];

                if (Array.isArray(names)) {
                 // Multiple files: Loop through and append individually to the same 'file' key
                    names.forEach((name, index) => {
                    formData.append(key, files[index], name);
                });
                } else if (typeof names === 'string') {
                    // Single file safeguard
                    formData.append(key, files, names);
                }
            } else {
                // Standard text inputs (like 'scope')
              formData.append(key, value);
            }
        }

        postData(FILE_UPLOAD, formData);
    }

    const getDate =(date)=>{
        return new Date(date).toLocaleDateString('en-CA');
    }

    const handleAction = (id)=>{
        const findDoc = files.find((f)=> f.id === id);
        setActionId(findDoc.id);
    }

    const columns = [
        {columnLabel: 'Name', render: (row)=> <span className='text-sm font-medium text-gray-900'>{row.file_name}</span>, id: 1 },
        {columnLabel: 'Date Modified', render: (row)=> <span className='text-sm font-medium text-gray-500'>{getDate(row.date_created)}</span>, id: 2 },
        {columnLabel: '', render: (row)=>  <div className='relative'>
            <span onClick={()=> handleAction(row.id)}><Ellipsis/></span>
         {  actionId === row.id && <div className='absolute rounded-xl bg-white z-10  py-4 flex flex-col items-start justify-start gap-2 w-[160px] left-[30px] top-0 shadow-lg border border-gray-300'>
                <div className='flex gap-2 items-center w-full block cursor-pointer px-2'><FolderInput size={18} /> Move</div>
                <div className='flex gap-2 items-center w-full block cursor-pointer px-2'> <Copy size={18} /> Rename</div>
                <div className='flex gap-2 items-center block cursor-pointer w-full px-2'> <Copy size={18} /> Copy</div>
                <div className='flex gap-2 items-center  px-2 pt-2 text-red-500 border-t border-gray-300 block cursor-pointer w-full'> <Trash2 size={18} />Delete</div>
            </div>}
        </div>
        
        , id: 3 },
    ]
  return (
    <div className='px-4 mt-[10px] height-full max-h-[88vh] overflow-auto'>
        <div className='flex justify-between items-center mb-[20px]'>
            <div className="left">
                <h2 className='font-semibold text-2xl mb-2'>Workspace Documents</h2>
                <p className='opacity-50 text-sm leading-loose'>Manage all your global files and assets here.</p>
            </div>
            <div className="right flex items-center gap-4">
                <button className='cursor-pointer border border-gray-300 rounded-xl px-4 py-2 flex gap-2 items-center'> <FolderInput size={18} /> New Folder</button>
                <button onClick={handleUpload}
                    className='cursor-pointer border border-transparent bg-blue-700 text-white rounded-xl px-4 py-2 flex items-center gap-2 '> <Download  size={18}/> Upload File</button>
            </div>
        </div>
        <div className='rounded-xl border border-gray-300'>
            <div className='border-b border-gray-200 p-4 flex items-center gap-4 '>
                <div className="relative">
                    <div className="absolute text-gray-300 top-[12px] left-[7px]"><Search size={18}/></div>
                    <input type="text" className='border border-gray-300 p-2 rounded-lg pl-[30px]' placeholder='Search documents' />
                </div>
                <div className='flex gap-2 rounded-xl bg-white-300 p-2 border border-gray-300'>
                    <div className='bg-gray-200'><Logs /></div>
                    <div><Grid3X3 /></div>
                </div>
            </div>
            <div>
                <TableComponent tableHeadList={columns} tableBodyList={files} taskId={null} taskInfo={null} />
            </div>
        </div>
        <Pagination totalPages={metaData.total} perPage={metaData.per_page} currentPage={metaData.page} onNext={handleNextPage} onPrevious={handlePreviousPage} onPageSizeChange={handlePageSizeChange} />
        <Modal open={isModalOpen} modalTitle={'Upload Document'} onClose={handleModalClose}>
            <div className='px-4'>
                <form ref={formRef} onSubmit={handleFileUpload}>
                    <div className='flex flex-col gap-1'>
                        <label htmlFor="scope" className='font-semibold'>Scope</label>
                        <input type="text" className='border border-gray-400 p-2 rounded-xl'
                            placeholder='Document scope...' defaultValue={formValue.scope} />
                    </div>
                    <input type="file" multiple accept='.doc, .docx, .pdf, .csv' onChange={(e)=> {
                        const selectedFiles = Array.from(e.target.files);
                        const fileNames = selectedFiles.map(file => file.name);
                        const fileObjects = selectedFiles.map(file => file);
                        setFormValue((prev)=>{
                            return {...prev, file: [fileNames, fileObjects]
                        }
                        })
                    }} />
                    <div className='flex justify-center items-center bg-blue-600 py-4 mt-[20px] border border-transparent text-white rounded-xl cusor-pointer'>
                         <button disabled={loading} className='w-full d-block cursor-pointer' type='submit'>{ loading ? 'Uploading Document...' :  "Upload Document"}</button>
                    </div>
                </form>
            </div>
        </Modal>
    </div>
  )
}

export default ClientDocument