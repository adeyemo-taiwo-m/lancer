import { useState, useRef, useEffect} from 'react';
import { Grid3X3, List, Plus, Folder, FileText, File, Image, Package } from 'lucide-react';
import Modal from '../../../utils/modal/modal';
import usePost from '../../../hooks/services/usePost';
import useAxiosPrivate from '../../../Components/axios/useAxiosPrivate';
import { truncatedFile, transformDateToDDMMYY, filterFiles } from '../../../utils/fileTruncate';
import { toast } from 'react-toastify';
import Pagination from '../../../utils/components/pagination';


const FILE_UPLOAD = 'files/upload';
const FILE_URL = 'files?scope=project';
const FOLDER_URL = 'folders';
const FILES_SCOPE_URL = 'files?scope=project';
const FOLDER_FILE_UPLOAD = 'files/upload';
export default function FileManager(project) {
  const [viewMode, setViewMode] = useState('list');
  const [isModalOpen, setIsModlOpen] = useState(false);
  const [folderModal, setFolderModal] = useState(false);
  const formRef = useRef(null);
  const { postData, loading, success} = usePost();
  const [files, setFiles] = useState([]);
  const [folderFiles, SetFolderFiles] = useState([]);
  const [searchString, setSearchString] = useState('');
  const [fetchingFiles, setFetchingFiles] = useState(false);
  const [openingFolder, setOpeningFolder] = useState(false);
  const [folderOpened, setisFolderOpened] = useState(false);
  const [filesFiltered, setFilesFiltered] = useState([]);
  const [folderId, setFolderId] = useState(0);
  const request = useAxiosPrivate();
  const [formValue, setFormValue] = useState({
      scope: 'project',
      project_id: project?.project?.id,
      attachment_type: 'project_doc',
      file: []
  });
  const [folderValue, setFolderValue] = useState({
    scope: 'project',
    project_id: project?.project?.id,
    name: ''
  })
  const [metaData, setMetaData] = useState({
    page: 1,
    per_page: 1,
    total: 1,
    pages: 1
  })

  const [foldermetaData, setFolderMetaData] = useState({
    page: 1,
    per_page: 1,
    total: 1,
    pages: 1
  })

  const closeModal = (open) =>{
    setIsModlOpen((prev)=> prev != open);
  }
  
  const closeFolderModal = (open) =>{
    setFolderModal((prev)=> prev != open);
  }
  
  const fetchFileWorkspace = async(page, per_page)=>{
    setFetchingFiles(true);
    try {
      const response = await request.get(`${FILE_URL}&page=${page}&per_page=${per_page}&project_id=${project.project.id}`);
        if(response.status === 200 || response.status === 201){
          const {folders, files} = response.data;
          setFiles(files);
          let map = new Map();
          if(folders?.length > 0){
            const mappedFolder = folders.map((f)=>{
              return {...f, file_name: f.name};
            })
            
            map.set('FOLDER_KEY', mappedFolder)
            const fo = map.get('FOLDER_KEY');
            setFiles((d)=>{
              return [...d, ...fo];
            });
          }
          setFetchingFiles(false)
          setMetaData((prev)=>{
            const {page, pages, per_page, total} = response.data;
            return{...prev, page: page, pages: pages, per_page: per_page, total: total}
          });
      }  
      
    } catch (error) {
      toast.error(error.message);
    }finally{
      setFetchingFiles(false);
    }
  }

  const openFolder = async(folderId, page, per_page) => {
    setOpeningFolder(true)
    try {
      const response = await request.get(`${FILES_SCOPE_URL}&&folder_id=${folderId}
        &&page=${page}&&per_page=${per_page}&&project_id=${project.project.id}`);
      if(response.status === 200 || response.status === 201){
        const {folders, files} = response.data;
          SetFolderFiles(files);
          let map = new Map();
          if(folders?.length > 0){
            const mappedFolder = folders.map((f)=>{
              return {...f, file_name: f.name};
            })
            
            map.set('FOLDER_FILE', mappedFolder)
            const fo = map.get('FOLDER_FILE');
            SetFolderFiles((d)=>{
              return [...d, ...fo];
            });
          }
          setFolderMetaData((prev)=>{
            const {page, pages, per_page, total} = response.data;
            return{...prev, page:page, pages: pages, per_page: per_page, total: total}
          });
      }
    } catch (error) {
      setOpeningFolder(false)
      const {error_message} = error.response.data;
      toast.error(error_message);
    }finally{
      setOpeningFolder(false);
    }
  }

  const handleFolderOpen = (folder) => {
    if(folder.file_type === 'documents')return;
    setisFolderOpened(true)
    openFolder(folder.id, metaData.page, metaData.per_page);
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    const isValid = folderValue.name.length !== 0;
    if(!isValid){
      toast.error('Folder Name must be Added to create a folder');
      return;
    } 
    postData(FOLDER_URL, folderValue);
  }

  useEffect(()=>{
    fetchFileWorkspace(1, 10);
  },[])

  const handleNextPage = (page) => {
    if(folderId !== 0){
      setFolderMetaData((p)=>{
        return {...p, page: p};
      })
      openFolder(folderId,  page , foldermetaData.per_page);
    }else{
      setMetaData((p)=>{
        return {...p, page: p};
      })
      fetchFileWorkspace(page, metaData.per_page);
    }
  }

  const handlePreviousPage = (page) => {
    if(folderId !== 0){
      setFolderMetaData((p)=>{
        return {...p, page: p};
      })
      openFolder(folderId , page, foldermetaData.per_page);
    }else{
      setMetaData((p)=>{
        return {...p, page: p};
      })
      fetchFileWorkspace(page, metaData.per_page);
    }
  }

  const handlePageSize = (size) => {
    if(openingFolder){
      const updateMetaData = {
        ...foldermetaData, per_page: size
      }
      setFolderMetaData(updateMetaData);
      openFolder(folderId, updateMetaData.page, updateMetaData.per_page);
    }else{
      const updateMetaData = {
        ...metaData, per_page: size
      }
      setMetaData(updateMetaData);
      fetchFileWorkspace(updateMetaData.page, updateMetaData.per_page);
    }
  }

  useEffect(() => {
      if (success) {
        if(!openingFolder && folderId === 0){
          formRef?.current?.reset();
          setIsModlOpen(false);
          setFolderModal(false);
          fetchFileWorkspace(1, 10);
          setFormValue({
            scope: 'project',
            project_id: project?.project?.id,
            attachment_type: 'project_doc',
            file: []
          });
          setFolderValue({
            scope: 'project',
            project_id: project?.project?.id,
            name: ''
          })
        }else{
          setFormValue({
            scope: 'project',
            project_id: project?.project?.id,
            attachment_type: 'project_doc',
            file: []
          });
          openFolder(folderId, 1, 10);
        }
      }
  }, [success]);

  const handleFileFilter  = (e) => {
    const term = e.target.value;
    setSearchString(term);
    const filteredFiles  = filterFiles(e, term, files);
    setFilesFiltered(filteredFiles);
  }

  const setFolderName = (e) => {
    const name = e?.target?.value;
    setFolderValue((n)=> {
      return {...n, name}
    })
  }

  const handleFileUpload = (e)=> {
      e.preventDefault();
      const formData = new FormData();
       //Validation logic here...
      const hasEmptyField = formValue['file'].length === 0;
        if(hasEmptyField){
          toast.error('At least one file must be uploaded!');
          return
        }else{
          for(let [key, value] of Object.entries(formValue)){
              if (key === 'file' && Array.isArray(value)) {
                const names = value[0];
                const files = value[1];
                if (Array.isArray(names)) {
                  // Multiple files: Loop through and append individually to the same 'file' key
                  names.forEach((name, index) => {
                  formData.append(key, files[index], name);
                });} 
                else if (typeof names === 'string') {
                  // Single file safeguard
                  formData.append(key, files, names);
                }
            } else {
              // Standard text inputs (like 'scope')
              formData.append(key, value);
              if(folderId !== 0){
                formData.append("folder_id", folderId);
              }
            }
          }
          if(!openingFolder && folderId !== 0){
            postData(FILE_UPLOAD, formData);
          }else{
            postData(FOLDER_FILE_UPLOAD, formData);
          }
        }
    }

  const getFileIcon = (type) => {
    const iconProps = { size: 20, className: 'text-gray-500' };
    const icons = {
      doc: <FileText {...iconProps} className='text-blue-500' />,
      pdf: <FileText {...iconProps} className='text-red-500' />,
      sheet: <FileText {...iconProps} className='text-green-500' />,
      image: <Image {...iconProps} className='text-purple-500' />,
      zip: <Package {...iconProps} className='text-orange-500' />
    };
    return icons[type] || <File {...iconProps} />;
  };

  const renderRootFolders = (fileToOpen, isFetching, key) => {
    if(isFetching){
      return <div><p className="text-xs text-gray-500">{`${key === 'FILE' ? 'Fetching Files Record...' : 'Opening folder...'}`}</p> </div> 
    }else{
      if(fileToOpen.length === 0  ){
        return <div className='flex justify-center'><p className="text-xs text-gray-500">{`${key === 'FILE' ? 'Document is Empty...' : 'No File to display...'}`}</p></div>
      }
      if(filesFiltered.length === 0  && searchString.length !== 0 ){
        return <div className='flex justify-center'><p className="text-xs text-gray-500">Search Document "{searchString}" cannot be find found..</p></div>
      }
     return <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
      {(filesFiltered.length === 0 ? fileToOpen : filesFiltered).map((folder) => (
        <div
          key={folder.id}
          onClick={() => {
            setFolderId(folder.id);
            handleFolderOpen(folder);
          }}
          className={`bg-white rounded-lg border border-gray-200 cursor-pointer hover:shadow-lg hover:border-blue-300 transition ${
            viewMode === 'grid' 
              ? 'p-5 flex flex-col items-center text-center' 
              : 'p-4 flex items-center gap-3'
          }`}
          >
          {viewMode === 'grid' ? (
            <>
              <div className="mb-3 flex justify-center">
                <div className="p-2 bg-blue-50 rounded-lg">
                  {folder.file_type === 'documents' && <File size={32} className='text-blue-600' />}
                  {folder.file_type !== 'documents' && <Folder size={32} className='text-blue-600' />}
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2 text-sm">{ folder.file_type === 'documents' ? truncatedFile(folder.file_name) : folder.name}</h3>
                <p className="text-xs text-gray-500"> Updated {transformDateToDDMMYY(folder.date_created ? folder.date_created : folder.timestamp ?  folder.timestamp :  Date.now())}</p>
              </div>
            </>
          ) : (
            <>
              <div className="p-2 bg-blue-50 rounded-lg flex-shrink-0" >
                {folder.file_type === 'documents' && <File size={32} className='text-blue-600' />}
                {folder.file_type !== 'documents' && <Folder size={32} className='text-blue-600' />}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 text-sm truncate">{folder.file_type === 'documents' ? truncatedFile(folder.file_name) : folder.name}</h3>
                <p className="text-xs text-gray-500">Updated {transformDateToDDMMYY(folder.date_created ? folder.date_created : folder.timestamp ?  folder.timestamp :  Date.now())}</p>
              </div>
            </>
          )}
        </div>
      ))}
    </div>
    }
  }
  

  return (
    <div className="w-full h-full bg-[#F9FAFB] p-4 sm:p-6">
      <div className="w-full">
        {/* White background container wrapping tabs, controls, and content */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
          {/* Controls */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 border-b border-gray-200">
            <div className="w-full sm:max-w-xs">
              <div className="relative flex flex-row justify-center items-center gap-3">
                <input
                  type="text"
                  placeholder="Search documents"
                  onChange={handleFileFilter}
                  className="w-full pl-3 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <div className='flex flex-row bg-black rounded-lg border-2 border-[#E5E7EB] gap-0'>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 transition cursor-pointer ${
                      viewMode === 'list'
                        ? 'bg-blue-100 text-blue-600'
                        : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                    }`}
                  >
                    <List size={18} />
                  </button>
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 transition cursor-pointer ${
                      viewMode === 'grid'
                        ? 'bg-blue-100 text-blue-600'
                        : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                    }`}
                  >
                    <Grid3X3 size={18} />
                  </button>
                </div>
              </div>
            </div>
            <div className="flex items-ceter gap-2">
              <div className="flex items-center gap-2" onClick={()=> setIsModlOpen(true)}>
                <button className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm ml-2">
                  <Plus size={18} />
                  { 'New File' }
                </button>
              </div>

              <div className="flex items-center gap-2" onClick={()=> setFolderModal(true)}>
                <button className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm ml-2">
                  <Plus size={18} />
                  { 'New Folder' }
                </button>
              </div>
            </div>
          </div>

        <Modal open={isModalOpen} onClose={closeModal} type={'m'} modalTitle={'File Upload'}>
                  <div className='px-4'>
                      <form ref={formRef} onSubmit={handleFileUpload}>
                          <div className='flex flex-col gap-1'>
                              <label htmlFor="scope" className='font-semibold'>Scope</label>
                              <input type="text" className='border border-gray-400 p-2 rounded-xl disabled:cursor-not-allowed'
                                  placeholder='Document scope...' defaultValue={formValue.scope} disabled={true} />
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
        <Modal open={folderModal} onClose={closeFolderModal} 
          modalTitle={'Folder Upload'} modalFooterBtn={`${loading ? 'Uploading Folder' : 'Upload Folder'}`} 
          handleAction={handleSubmit} type={'m'} disableFooterBtn={loading} >
          <div className='w-full px-2 py-4'>
            <div className='flex flex-col gap-2'>
              <label htmlFor="scope">
                Scope
              </label>
              <input type="text" className='border border-gray-300 p-2 rounded-lg disabled:cursor-not-allowed '  defaultValue={folderValue.scope} disabled={true} />
            </div>
            <div className='flex flex-col gap-2 mt-3'>
              <label htmlFor="scope">
                Folder Name
              </label>
              <input type="text" placeholder='Set a name for your folder' className='border border-gray-300 p-2 rounded-lg' onChange={setFolderName} />
            </div>
          </div>
        </Modal>
        
          {/* Content */}
          <div className="p-5 h-[450px] overflow-auto">
            {(folderOpened) && <button className='cursor-pointer text-sm text-gray-500 font-semibold mb-3' onClick={()=>{ 
              setisFolderOpened(false);
              SetFolderFiles([]);
              setFolderId(0);
              fetchFileWorkspace(1,10)}}>Back to root Folder</button> }
            {(files && !folderOpened ) && renderRootFolders(files, fetchingFiles, 'FILE')}
            {(folderFiles && folderOpened) && renderRootFolders(folderFiles, openingFolder, 'FOLDER')}
          </div>
          <Pagination totalPages={((folderId !== 0) ? (foldermetaData.total) : (metaData.total))}
          perPage={((folderId !== 0) ? (foldermetaData.per_page) : (metaData.per_page))} 
          currentPage={((folderId !== 0) ? (foldermetaData.page) : (metaData.page))} 
          onNext={handleNextPage} onPrevious={handlePreviousPage} 
          onPageSizeChange={handlePageSize} />
        </div>
      </div>
  </div>
  );
}