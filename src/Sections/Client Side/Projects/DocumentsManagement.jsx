import { useState, useRef, useEffect} from 'react';
import { Grid3X3, List, Plus, Download, Folder, Briefcase, FileText, File, Image, Package, Search, ArrowLeft } from 'lucide-react';
import Modal from '../../../utils/modal/modal';
import usePost from '../../../hooks/services/usePost';
import useAxiosPrivate from '../../../Components/axios/useAxiosPrivate';
import { truncatedFile, transformDateToDDMMYY, filterFiles } from '../../../utils/fileTruncate';
import { toast } from 'react-toastify';


const FILE_UPLOAD = 'files/upload';
const FILE_URL = 'files?scope=project';
export default function FileManager(project) {
  const [currentView, setCurrentView] = useState('root');
  const [viewMode, setViewMode] = useState('list');
  const [activeTab, setActiveTab] = useState('root');
  const [isModalOpen, setIsModlOpen] = useState(false);
  const formRef = useRef(null);
  const { postData, loading, success} = usePost();
  const [files, setFiles] = useState([]);
  const [searchString, setSearchString] = useState('');
  const [fetchingFiles, setFetchingFiles] = useState(false);
  const [filesFiltered, setFilesFiltered] = useState([]);
  const request = useAxiosPrivate();
  const [formValue, setFormValue] = useState({
      scope: 'project',
      project_id: project?.project?.id,
      attachment_type: 'project_doc',
      file: []
  });

  
  const [metaData, setMetaData] = useState({
    page: 1,
    per_page: 1,
    total: 1,
    pages: 1
  })

  const closeModal = (open) =>{
    setIsModlOpen((prev)=> prev != open);
  }
  
  const fetchFileWorkspace = async(page, per_page)=>{
    setFetchingFiles(true);
    try {
      const response = await request.get(`${FILE_URL}&page=${page}&per_page=${per_page}&project_id=${project.project.id}`);
      if(response.status === 200 || response.status === 201){
          setFiles(response.data.files);
          setFetchingFiles(false)
          setMetaData((prev)=>{
          return{...prev, page:response.data.page, pages: response.data.pages, per_page: response.data.per_page, total: response.data.total}
        });
      }  
      
    } catch (error) {
      toast.error(error.message);
    }finally{
      setFetchingFiles(false);
    }
  }

  useEffect(()=>{
      fetchFileWorkspace(1, 10);
  },[])

  useEffect(() => {
      if (success) {
          formRef?.current?.reset();
          setIsModlOpen(false);
          fetchFileWorkspace(1, 10);
          setFormValue({
            scope: 'project',
            project_id: project?.project?.id,
            attachment_type: 'project_doc',
            file: []
          });
      }
  }, [success]);

  const handleFileFilter  = (e) => {
    const term = e.target.value;
    setSearchString(term);
    const filteredFiles  = filterFiles(e, term, files);
    setFilesFiltered(filteredFiles);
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
    }

  const fileStructure = {
    root: {
      name: 'Root Folder',
      type: 'folder',
      folders: [
        {
          id: 'project-req',
          name: 'Project Requirements',
          fileCount: 3,
          lastUpdated: '2023-05-15',
          files: [
            { id: 1, name: 'Initial Requirements.docx', size: '245 KB', date: '2023-05-10', type: 'doc' },
            { id: 2, name: 'Technical Specifications.pdf', size: '1.2 MB', date: '2023-05-12', type: 'pdf' },
            { id: 3, name: 'User Stories.xlsx', size: '380 KB', date: '2023-05-15', type: 'sheet' }
          ]
        },
        {
          id: 'client-assets',
          name: 'Client Assets',
          fileCount: 5,
          lastUpdated: '2023-06-12',
          files: [
            { id: 1, name: 'Logo.png', size: '120 KB', date: '2023-05-01', type: 'image' },
            { id: 2, name: 'Brand Guideline.pdf', size: '1.2 MB', date: '2023-05-12', type: 'pdf' },
            { id: 3, name: 'Product Photos.zip', size: '15 MB', date: '2023-06-01', type: 'zip' },
            { id: 4, name: 'Banner Images.zip', size: '8.3 MB', date: '2023-06-02', type: 'zip' },
            { id: 5, name: 'Color Palette.png', size: '5 MB', date: '2023-06-02', type: 'image' }
          ]
        },
        {
          id: 'contracts',
          name: 'Contracts',
          fileCount: 2,
          lastUpdated: '2023-04-28',
          files: [
            { id: 1, name: 'Service Agreement.pdf', size: '850 KB', date: '2023-04-15', type: 'pdf' },
            { id: 2, name: 'NDA.docx', size: '320 KB', date: '2023-04-28', type: 'doc' }
          ]
        }
      ]
    },
    jobs: [
      {
        id: 'damilare',
        name: 'Damilare Alabi',
        role: 'Operation Manager',
        lastEdited: '2023-06-10',
        fileCount: 3,
        files: [
          { id: 1, name: 'Meeting Notes.docx', size: '180 KB', date: '2023-06-05', type: 'doc' },
          { id: 2, name: 'Client Feedback.pdf', size: '750 KB', date: '2023-06-08', type: 'pdf' },
          { id: 3, name: 'Project Timeline.xlsx', size: '450 KB', date: '2023-06-05', type: 'sheet' }
        ]
      },
      {
        id: 'ocheje',
        name: 'Ocheje Sunday',
        role: 'Inventory Specialist',
        lastEdited: '2023-06-15',
        fileCount: 0,
        files: []
      },
      {
        id: 'hephzibah',
        name: 'Hephzibah Ilori',
        role: 'Customer Support Lead',
        lastEdited: '2023-06-12',
        fileCount: 0,
        files: []
      }
    ]
  };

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

  const renderRootFolders = () => {
    if(fetchingFiles){
      return <div><p className="text-xs text-gray-500">Fetching Files Record...</p> </div> 
    }else{
      if(files.length === 0 ){
        return <div className='flex justify-center'><p className="text-xs text-gray-500">Document is Empty...</p></div>
      }
      if(filesFiltered.length === 0  && searchString.length !== 0 ){
        return <div className='flex justify-center'><p className="text-xs text-gray-500">`Search Document ${searchString} cannot be find found..`</p></div>
      }
     return <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
      {(filesFiltered.length === 0 ? files : filesFiltered).map((folder) => (
        <div
          key={folder.id}
          onClick={() => { setCurrentView(folder.id); setActiveTab('root'); }}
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
                  <Folder size={32} className='text-blue-600' />
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2 text-sm">{truncatedFile(folder.file_name)}</h3>
                <p className="text-xs text-gray-500"> Updated {transformDateToDDMMYY(folder.date_created)}</p>
              </div>
            </>
          ) : (
            <>
              <div className="p-2 bg-blue-50 rounded-lg flex-shrink-0">
                <Folder size={24} className='text-blue-600' />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 text-sm truncate">{truncatedFile(folder.file_name)}</h3>
                <p className="text-xs text-gray-500">Updated {transformDateToDDMMYY(folder.date_created)}</p>
              </div>
            </>
          )}
        </div>
      ))}
    </div>
    }
  }
  

  const renderJobFolders = () => (
    <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
      {fileStructure.jobs.map((job) => (
        <div
          key={job.id}
          onClick={() => { setCurrentView(job.id); setActiveTab('jobs'); }}
          className={`bg-white rounded-lg border border-gray-200 cursor-pointer hover:shadow-lg hover:border-purple-300 transition ${
            viewMode === 'grid' 
              ? 'p-5 flex flex-col items-center text-center' 
              : 'p-4 flex items-center gap-3'
          }`}
        >
          {viewMode === 'grid' ? (
            <>
              <div className="mb-3 flex justify-center">
                <div className="p-2 bg-purple-50 rounded-lg">
                  <Briefcase size={32} className='text-purple-600' />
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1 text-sm">Created by {job.name}</h3>
                <p className="text-xs text-gray-500 mb-2">{job.role}</p>
                <p className="text-xs text-gray-400">Last edited: {job.lastEdited}</p>
              </div>
            </>
          ) : (
            <>
              <div className="p-2 bg-purple-50 rounded-lg flex-shrink-0">
                <Briefcase size={24} className='text-purple-600' />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 text-sm truncate">Created by {job.name}</h3>
                <p className="text-xs text-gray-500">{job.role}</p>
                <p className="text-xs text-gray-400">Last edited: {job.lastEdited}</p>
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );

  const renderFiles = (files, folderName) => (
    <div>
      <div className="flex items-center gap-3 mb-5">
        <button
          onClick={() => setCurrentView('root')}
          className="p-2 hover:bg-gray-100 rounded-lg transition flex-shrink-0"
        >
          <Briefcase size={18} className="text-[#16A34A]" />
        </button>
        <div>
          <h2 className="text-lg font-semibold text-gray-900">{folderName}</h2>
          <p className="text-xs text-gray-500">{files.length} documents</p>
        </div>
      </div>

      <div className="space-y-2">
        {files.map((file) => (
          <div key={file.id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              {getFileIcon(file.type)}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 text-sm truncate">{file.name}</p>
                <p className="text-xs text-gray-500">{file.size} • Modified {file.date}</p>
              </div>
            </div>
            <button className="p-2 hover:bg-gray-200 rounded-lg transition flex-shrink-0">
              <Download size={18} className="text-gray-600" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="w-full h-full bg-[#F9FAFB] p-4 sm:p-6">
    <div className="w-full">
  {/* White background container wrapping tabs, controls, and content */}
  <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
    {/* Tabs */}
    <div className="flex border-b border-gray-200">
      <button
        onClick={() => { setActiveTab('root'); setCurrentView('root'); }}
        className={`flex items-center gap-2 px-4 py-3 font-medium border-b-3 transition text-sm ${
          activeTab === 'root'
            ? 'border-[[#1D4ED8]] text-[#1D4ED8]'
            : 'border-transparent text-gray-600 hover:text-gray-900'
        }`}
      >
        <Folder size={18} />
        Root Folder
      </button>
      <button
        onClick={() => { setActiveTab('jobs'); setCurrentView('root'); }}
        className={`flex items-center gap-2 px-4 py-3 font-medium border-b-3 transition text-sm ${
          activeTab === 'jobs'
            ? 'border-[#1D4ED8] text-[#1D4ED8]'
            : 'border-transparent text-gray-600 hover:text-gray-900'
        }`}
      >
        <Briefcase size={18} />
        Job Folder
      </button>
    </div>

    {/* Controls */}
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 border-b border-gray-200">
      <div className="w-full sm:max-w-xs">
        <div className="relative flex flex-row justify-center items-center gap-3">
          <div>
            <ArrowLeft size={24}/>
          </div>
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
      <div className="flex items-center gap-2" onClick={()=> setIsModlOpen(true)}>
        <button className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm ml-2">
          <Plus size={18} />
          {currentView === 'root' ? 'New Folder' : 'Upload'}
        </button>
      </div>
    </div>

   <Modal open={isModalOpen} onClose={closeModal} type={'m'} modalTitle={'File Upload'}>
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
    {/* Content */}
    <div className="p-5">
      {activeTab === 'root' && currentView === 'root' && renderRootFolders()}
      {/* {activeTab === 'root' && currentView !== 'root' && renderFiles(
        fileStructure.root.folders.find(f => f.id === currentView)?.files || [],
        fileStructure.root.folders.find(f => f.id === currentView)?.name || ''
      )} */}
      {activeTab === 'jobs' && currentView === 'root' && renderJobFolders()}
      {activeTab === 'jobs' && currentView !== 'root' && renderFiles(
        fileStructure.jobs.find(j => j.id === currentView)?.files || [],
        fileStructure.jobs.find(j => j.id === currentView)?.name || ''
      )}
    </div>
  </div>
</div>
    </div>
  );
}