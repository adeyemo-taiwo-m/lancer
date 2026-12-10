import { useCallback, useEffect, useRef, useState } from 'react';
import TableComponent from '../../utils/table/TableComponent';
import { Ellipsis, Logs, Grid3X3, Download, FolderInput, Search, Copy, Trash2, Briefcase, Check } from 'lucide-react';
import Modal from '../../utils/modal/modal';
import usePost from '../../hooks/services/usePost';
import Pagination from '../../utils/components/pagination';
import useAxiosPrivate from '../../Components/axios/useAxiosPrivate';
import { truncatedFile } from '../../utils/fileTruncate';
import { extractDocumentsPayload } from '../../utils/api/projectAdapters';

const DOCUMENTS_ENDPOINT = 'documents';

const projectsDetails = [
    {id: 1, title: 'Marketing Mangement', subTitle: 'Marketing project'},
    {id: 2, title: 'Government Project', subTitle: 'Operations'},
    {id: 3, title: 'Financial Reporting & Analysis', subTitle: 'Cross-functional'},
    {id: 4, title: 'E-commerce Website Redesign Mangement', subTitle: 'Internal'},
    {id: 5, title: 'Software Development', subTitle: 'Engineering'},
]

const ClientDocument = () => {
   
    const request = useAxiosPrivate();
    const [files, setFiles] = useState([]);
    const [isModalOpen, setModalOpen] = useState(false);
    const [isMoveable, setIsMoveable] = useState(false);
    const [fileName, setFileName] = useState('');
    const [projectMetaData, setProjectMetaData] = useState('Marketing Mangement');
    const [projects, setProjects] = useState(projectsDetails);
    const [actionId, setActionId] = useState(0);
    const formRef = useRef(null);
    const [fetchingData, setFetchingData] = useState(false);
    const [viewMode, setViewMode] = useState('block');
    const [formValue, setFormValue] = useState({
        scope: 'workspace',
        file: []
    });
    const [metaData, setMetaData] = useState({
        page: 1,
        per_page: 10,
        total: 0,
        pages: 1
    });
    const { postData, loading, success } = usePost();

    const fetchFileWorkspace = useCallback(async (page = 1, per_page = 10) => {
        setFetchingData(true);
        try {
            const response = await request.get(
                `${DOCUMENTS_ENDPOINT}?category=workspace&page=${page}&per_page=${per_page}`
            );
            if (response.status === 200 || response.status === 201) {
                const extracted = extractDocumentsPayload(response.data);
                const mappedFolders = extracted.folders.map((f) => ({
                    ...f,
                    file_name: f.file_name || f.name,
                    date_created: f.date_created || f.created_at,
                }));
                setFiles([...extracted.files, ...mappedFolders]);
                setMetaData({
                    page: extracted.page,
                    pages: extracted.pages,
                    per_page: extracted.perPage,
                    total: extracted.total,
                });
            }
        } catch {
            setFiles([]);
        } finally {
            setFetchingData(false);
        }
    }, [request]);

    useEffect(() => {
        fetchFileWorkspace(1, 10);
    }, [fetchFileWorkspace]);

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
    }, [success, fetchFileWorkspace]);

    const handleUpload=()=>{
        setModalOpen(true);
    }

    const handleModalClose = (close)=>{
        setModalOpen((prev)=> prev != close)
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

    

    const handleFileUpload = (e) => {
        e.preventDefault();
        if (formValue.scope === '' || formValue.file.length === 0) return;

        const formData = new FormData();
        formData.append('action', 'upload');
        formData.append('category', formValue.scope === 'workspace' ? 'workspace' : formValue.scope);
        formData.append('scope', formValue.scope);

        const names = formValue.file[0];
        const pickedFiles = formValue.file[1];
        if (Array.isArray(names)) {
            names.forEach((name, index) => {
                formData.append('files', pickedFiles[index], name);
            });
        } else if (typeof names === 'string') {
            formData.append('file', pickedFiles, names);
        }

        postData(DOCUMENTS_ENDPOINT, formData);
    };

    const getDate = (date) => {
        if (!date) return '—';
        const parsed = new Date(date);
        return Number.isNaN(parsed.getTime()) ? '—' : parsed.toLocaleDateString('en-CA');
    };

    const handleAction = (id)=>{
        const findDoc = files.find((f)=> f.id === id);
        setActionId(findDoc.id);
    }

    const handleMoveableProjectCloseModal = (close)=>{
        setIsMoveable((prev)=> prev != close);
    }

    const handleMoveableFile = (id, open) => {
        setIsMoveable(open);
        const file = files.find(f => f.id === id);
        setFileName(file.file_name);
    }

    const onTruncateFile = (fileName)=>{
        const trf = truncatedFile(fileName)
        return <span className='text-sm font-medium text-gray-900'>{trf}</span>;
    }

    const onViewChange = (viewMode) => {
        setViewMode(viewMode)
    }

    const columns = [
        {columnLabel: 'Name', render: (row)=> onTruncateFile(row.file_name || row.name || 'Untitled'), id: 1 },
        {columnLabel: 'Date Modified', render: (row)=> <span className='text-sm font-medium text-gray-500'>{getDate(row.date_created || row.updated_at || row.created_at)}</span>, id: 2 },
        {columnLabel: '', render: (row)=>  <div className='relative bg-gray-100 p-2 rounded-xl flex justify-center cursor-pointer w-[60px]'>
            <span onClick={()=> handleAction(row.id)}><Ellipsis/></span>
         {  actionId === row.id && <div className='absolute rounded-xl bg-white z-10  py-4 flex flex-col items-start justify-start gap-2 w-[160px] left-[45px] top-0 shadow-lg border border-gray-300'>
                <div className='flex gap-2 items-center w-full block cursor-pointer px-2' onClick={()=> handleMoveableFile(row.id, true)}><FolderInput size={18} className='text-gray-400' /> Move</div>
                <div className='flex gap-2 items-center w-full block cursor-pointer px-2'> <Copy size={18} className='text-gray-400' /> Rename</div>
                <div className='flex gap-2 items-center block cursor-pointer w-full px-2'> <Copy size={18} className='text-gray-400' /> Copy</div>
                <div className='flex gap-2 items-center  px-2 pt-2 text-red-500 border-t border-gray-300 block cursor-pointer w-full'> <Trash2 size={18} />Delete</div>
            </div>}
        </div>
        
        , id: 3 },
    ]

    const onProjectSelected = (projectInfo) => {
        setProjectMetaData(projectInfo.title);
    }

    const handleSearchProject = (e) => {
        e.preventDefault();
        const term = e.target.value;
        if(term === ''){
            setProjects(projectsDetails);
        }else{
            const project = projectsDetails.filter((p)=> {
                return p.title.toLowerCase().includes(term.toLowerCase())
            })
            setProjects(project);
        }
    }

    const onMove = ()=>{

    }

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
                <div className='flex gap-2 justify-center items-center rounded-lg overflow-hidden p-1 bg-white-300  border border-gray-300 bg-gray-200 '>
                    <div onClick={()=> onViewChange('block')} className={`${viewMode === 'block' ? 'bg-blue-200 px-2 py-1 rounded-lg' : ''} transition-color duration-300 cursor-pointer`}><Logs size={20} /></div>
                    <div onClick={()=> onViewChange('grid')} className={`${viewMode === 'grid' ? 'bg-blue-200 px-2 py-1 rounded-lg' : ''} transition-color duration-300  cursor-pointer`}><Grid3X3 size={20} /></div>
                </div>
            </div>
            <div>
                {fetchingData && <div className='pl-[30px] py-4'><p className="text-xs text-gray-500">Fetching Files Record...</p> </div> }
                {(!fetchingData && viewMode === 'block') && <TableComponent tableHeadList={columns} tableBodyList={files} taskId={null} taskInfo={null} /> }
            </div>
        </div>
        <Pagination totalPages={metaData.total} perPage={metaData.per_page} currentPage={metaData.page} onNext={handleNextPage} onPrevious={handlePreviousPage} onPageSizeChange={handlePageSizeChange} />
        <Modal open={isModalOpen} modalTitle={'Upload Document'} onClose={handleModalClose} type={'m'}>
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
        <Modal open={isMoveable} modalTitle={'Move to project'} 
        onClose={handleMoveableProjectCloseModal} 
        modalFooterBtn={'Move here'}
        handleAction={onMove}
        type={'l'}
        modalSubTitle={<span className='flex items-center gap-2'>
            <span className='opacity-50 flex items-center'>Choose a destination</span> 
            <span className='font-extrabold font-lg'>{truncatedFile(fileName)}</span></span>} >
            <div className='px-6 py-2'>
                <div className="w-full">
                    <input type="text" placeholder='Search Projects...'  className='border border-gray-300 rounded-xl pl-[30px] w-full py-2' onChange={handleSearchProject}/>
                </div>
                <div className='flex flex-col gap-2 mt-3'>
                    {projects.map((p) => {
                        return  <div className={`flex items-center gap-4 px-2 justify-between transition-all duration-300 cursor-pointer ${projectMetaData === p.title ? 'bg-blue-200 rounded-lg' : ''}`} key={p.id} onClick={()=>onProjectSelected(p)}>
                            <div className='flex items-center gap-4'>
                                    <div className={`rounded-sm px-2 py-2 shadow-sm ${projectMetaData === p.title ? 'bg-blue-300 text-blue-700' : ' text-gray-600 bg-gray-100'}`}><Briefcase size={18}  /></div>
                                        <div className="flex flex-col">
                                            <span className={`${projectMetaData === p.title ? 'font-semibold text-blue-600' : ''}`}>{p.title}</span>
                                            <p className='text-300 opacity-50 text-sm'>{p.subTitle}</p>
                                        </div>
                            </div>
                                {projectMetaData === p.title && <div className='text-blue-500'><Check size={18} /></div>}
                            </div>
                    })}

                </div>
            </div>
        </Modal>
    </div>
  )
}

export default ClientDocument