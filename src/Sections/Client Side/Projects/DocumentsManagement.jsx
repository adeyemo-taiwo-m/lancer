import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Grid3X3, List, Plus, Folder, File, Download } from 'lucide-react';
import { useParams } from 'react-router-dom';
import Modal from '../../../utils/modal/modal';
import usePost from '../../../hooks/services/usePost';
import useAxiosPrivate from '../../../Components/axios/useAxiosPrivate';
import useGetAuth from '../../../utils/useGetAuth';
import { truncatedFile, transformDateToDDMMYY, filterFiles } from '../../../utils/fileTruncate';
import { toast } from 'react-toastify';
import Pagination from '../../../utils/components/pagination';
import { extractDocumentsPayload } from '../../../utils/api/projectAdapters';

const DOCUMENTS_ENDPOINT = 'documents';

const isFolderItem = (entry) => {
  if (!entry || typeof entry !== 'object') return false;
  if (entry.entity_type === 'folder' || entry.is_folder === true) return true;
  if (entry.file_type === 'documents' || entry.file_type === 'file') return false;
  if (entry.file_name && !entry.name) return false;
  return Boolean(entry.name) && !entry.extension && !entry.file_size;
};

export default function FileManager({ project }) {
  const { id: routeId } = useParams();
  const projectId = project?.id ?? project?.project_id ?? routeId ?? sessionStorage.getItem('PROJECT_ID');
  const getAuth = useGetAuth();
  const authData = useMemo(() => getAuth(), [getAuth]);
  const userId = authData?.user_id ?? authData?.id;

  const activeTeamId = useMemo(() => {
    const teams = Array.isArray(project?.teams)
      ? project.teams
      : Array.isArray(project?.jobs)
      ? project.jobs
      : [];
    if (userId !== undefined && userId !== null) {
      const led = teams.find((t) => {
        const lid = t?.lead_id ?? t?.team_lead_id ?? t?.team_lead_profile?.id ?? t?.team_lead?.id;
        return lid !== undefined && lid !== null && String(lid) === String(userId);
      });
      if (led) return led.id ?? led.team_id ?? null;
    }
    return project?.team_id ?? teams[0]?.id ?? teams[0]?.team_id ?? null;
  }, [project?.teams, project?.jobs, project?.team_id, userId]);

  const [viewMode, setViewMode] = useState('list');
  const [activeSpace, setActiveSpace] = useState('all');
  const [capabilities, setCapabilities] = useState(null);
  const [isModalOpen, setIsModlOpen] = useState(false);
  const [folderModal, setFolderModal] = useState(false);
  const formRef = useRef(null);
  const { postData, loading, success } = usePost();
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
    file: [],
  });
  const [folderValue, setFolderValue] = useState({
    name: '',
  });
  const [metaData, setMetaData] = useState({
    page: 1,
    per_page: 10,
    total: 0,
    pages: 1,
  });

  const [foldermetaData, setFolderMetaData] = useState({
    page: 1,
    per_page: 10,
    total: 0,
    pages: 1,
  });

  const closeModal = (open) => {
    setIsModlOpen((prev) => prev !== open);
  };

  const closeFolderModal = (open) => {
    setFolderModal((prev) => prev !== open);
  };

  const resolvedWriteTarget = useMemo(() => {
    const dest = capabilities?.destination_categories || {};
    if (activeSpace === 'team_space') {
      return {
        scope: 'team',
        category: 'team_space',
        teamId: activeTeamId,
      };
    }
    if (activeSpace === 'project_space') {
      return {
        scope: 'project',
        category: 'project_space',
        teamId: null,
      };
    }
    if (dest.team_space && !dest.project_space && activeTeamId) {
      return {
        scope: 'team',
        category: 'team_space',
        teamId: activeTeamId,
      };
    }
    if (project?.position === 'team_lead' && activeTeamId && !dest.project_space) {
      return {
        scope: 'team',
        category: 'team_space',
        teamId: activeTeamId,
      };
    }
    return {
      scope: 'project',
      category: 'project_space',
      teamId: null,
    };
  }, [activeSpace, activeTeamId, capabilities, project?.position]);

  const buildDocumentsQuery = useCallback(
    (page = 1, per_page = 10, targetFolderId = null) => {
      const params = new URLSearchParams();
      if (projectId) params.set('project_id', String(projectId));
      if (activeSpace === 'completed_work') {
        params.set('collection', 'completed_work');
      } else if (activeSpace !== 'all') {
        params.set('category', activeSpace);
        if (activeSpace === 'team_space' && activeTeamId) {
          params.set('team_id', String(activeTeamId));
        }
      }
      if (targetFolderId) {
        params.set('folder_id', String(targetFolderId));
      }
      params.set('page', String(page));
      params.set('per_page', String(per_page));
      return `${DOCUMENTS_ENDPOINT}?${params.toString()}`;
    },
    [projectId, activeSpace, activeTeamId]
  );

  const fetchFileWorkspace = useCallback(async (page = 1, per_page = 10) => {
    if (!projectId) return;
    setFetchingFiles(true);
    try {
      const response = await request.get(buildDocumentsQuery(page, per_page));
      if (response.status === 200 || response.status === 201) {
        const extracted = extractDocumentsPayload(response.data);
        if (extracted.capabilities) {
          setCapabilities(extracted.capabilities);
        }
        const mappedFiles = extracted.files.map((f) => ({
          ...f,
          file_type: f.file_type || 'documents',
        }));
        const mappedFolders = extracted.folders.map((f) => ({
          ...f,
          entity_type: 'folder',
          file_name: f.file_name || f.name,
        }));
        setFiles([...mappedFiles, ...mappedFolders]);
        setMetaData({
          page: extracted.page,
          pages: extracted.pages,
          per_page: extracted.perPage,
          total: extracted.total,
        });
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.error_message ||
          error?.message ||
          'Failed to load project documents.'
      );
    } finally {
      setFetchingFiles(false);
    }
  }, [projectId, request, buildDocumentsQuery]);

  const openFolder = useCallback(async (targetFolderId, page = 1, per_page = 10) => {
    if (!projectId) return;
    setOpeningFolder(true);
    try {
      const response = await request.get(buildDocumentsQuery(page, per_page, targetFolderId));
      if (response.status === 200 || response.status === 201) {
        const extracted = extractDocumentsPayload(response.data);
        const mappedFiles = extracted.files.map((f) => ({
          ...f,
          file_type: f.file_type || 'documents',
        }));
        const mappedFolders = extracted.folders.map((f) => ({
          ...f,
          entity_type: 'folder',
          file_name: f.file_name || f.name,
        }));
        SetFolderFiles([...mappedFiles, ...mappedFolders]);
        setFolderMetaData({
          page: extracted.page,
          pages: extracted.pages,
          per_page: extracted.perPage,
          total: extracted.total,
        });
      }
    } catch (error) {
      const msg =
        error?.response?.data?.error_message ||
        error?.message ||
        'Failed to open folder.';
      toast.error(msg);
    } finally {
      setOpeningFolder(false);
    }
  }, [projectId, request, buildDocumentsQuery]);

  const handleFileDownload = async (fileItem) => {
    if (!fileItem?.id) return;
    try {
      const response = await request.get(
        `${DOCUMENTS_ENDPOINT}?download=true&file_id=${encodeURIComponent(fileItem.id)}`,
        { responseType: 'blob' }
      );
      const blobUrl = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileItem.file_name || fileItem.name || `document-${fileItem.id}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (error) {
      toast.error(
        error?.response?.data?.error_message ||
          error?.message ||
          'Unable to download this document.'
      );
    }
  };

  const handleFolderOpen = (entry) => {
    if (!isFolderItem(entry)) {
      handleFileDownload(entry);
      return;
    }
    setFolderId(entry.id);
    setisFolderOpened(true);
    openFolder(entry.id, 1, foldermetaData.per_page);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!folderValue.name.trim()) {
      toast.error('Folder Name must be added to create a folder');
      return;
    }
    const formData = new FormData();
    formData.append('action', 'create');
    formData.append('scope', resolvedWriteTarget.scope);
    formData.append('category', resolvedWriteTarget.category);
    if (projectId) formData.append('project_id', String(projectId));
    if (resolvedWriteTarget.category === 'team_space' && resolvedWriteTarget.teamId) {
      formData.append('team_id', String(resolvedWriteTarget.teamId));
    }
    formData.append('name', folderValue.name.trim());
    if (folderId !== 0) {
      formData.append('parent_id', String(folderId));
    }
    postData(DOCUMENTS_ENDPOINT, formData);
  };

  useEffect(() => {
    setisFolderOpened(false);
    setFolderId(0);
    SetFolderFiles([]);
    fetchFileWorkspace(1, 10);
  }, [fetchFileWorkspace]);

  const handleNextPage = (page) => {
    if (folderId !== 0) {
      setFolderMetaData((p) => ({ ...p, page }));
      openFolder(folderId, page, foldermetaData.per_page);
    } else {
      setMetaData((p) => ({ ...p, page }));
      fetchFileWorkspace(page, metaData.per_page);
    }
  };

  const handlePreviousPage = (page) => {
    if (folderId !== 0) {
      setFolderMetaData((p) => ({ ...p, page }));
      openFolder(folderId, page, foldermetaData.per_page);
    } else {
      setMetaData((p) => ({ ...p, page }));
      fetchFileWorkspace(page, metaData.per_page);
    }
  };

  const handlePageSize = (size) => {
    if (folderId !== 0) {
      setFolderMetaData((p) => ({ ...p, per_page: size, page: 1 }));
      openFolder(folderId, 1, size);
    } else {
      setMetaData((p) => ({ ...p, per_page: size, page: 1 }));
      fetchFileWorkspace(1, size);
    }
  };

  useEffect(() => {
    if (success) {
      formRef?.current?.reset();
      setIsModlOpen(false);
      setFolderModal(false);
      setFormValue({ file: [] });
      setFolderValue({ name: '' });
      if (!openingFolder && folderId === 0) {
        fetchFileWorkspace(1, 10);
      } else {
        openFolder(folderId, 1, 10);
      }
    }
  }, [success, openingFolder, folderId, fetchFileWorkspace, openFolder]);

  const handleFileFilter = (e) => {
    const term = e.target.value;
    setSearchString(term);
    const filteredFiles = filterFiles(e, term, files);
    setFilesFiltered(filteredFiles);
  };

  const setFolderName = (e) => {
    const name = e?.target?.value;
    setFolderValue((n) => ({ ...n, name }));
  };

  const handleFileUpload = (e) => {
    e.preventDefault();
    const hasEmptyField = formValue.file.length === 0;
    if (hasEmptyField) {
      toast.error('At least one file must be uploaded!');
      return;
    }

    const formData = new FormData();
    formData.append('action', 'upload');
    formData.append('scope', resolvedWriteTarget.scope);
    formData.append('category', resolvedWriteTarget.category);
    if (projectId) formData.append('project_id', String(projectId));
    if (resolvedWriteTarget.category === 'team_space' && resolvedWriteTarget.teamId) {
      formData.append('team_id', String(resolvedWriteTarget.teamId));
    }
    if (folderId !== 0) formData.append('folder_id', String(folderId));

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

  const renderRootFolders = (fileToOpen, isFetching, key) => {
    if(isFetching){
      return <div><p className="text-xs text-gray-500">{`${key === 'FILE' ? 'Fetching Files Record...' : 'Opening folder...'}`}</p> </div> 
    }else{
      if(fileToOpen.length === 0  ){
        return <div className='flex justify-center'><p className="text-xs text-gray-500">{`${key === 'FILE' ? 'Document is Empty...' : 'No File to display...'}`}</p></div>
      }
      if(filesFiltered.length === 0  && searchString.length !== 0 ){
        return <div className='flex justify-center'><p className="text-xs text-gray-500">Search Document "{searchString}" cannot be found..</p></div>
      }
     return <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
      {(filesFiltered.length === 0 ? fileToOpen : filesFiltered).map((folder, idx) => {
        const folderEntry = isFolderItem(folder);
        return (
        <div
          key={`${folderEntry ? 'folder' : 'file'}-${folder.id ?? idx}`}
          onClick={() => handleFolderOpen(folder)}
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
                  {!folderEntry ? <File size={32} className='text-blue-600' /> : <Folder size={32} className='text-blue-600' />}
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2 text-sm">{!folderEntry ? truncatedFile(folder.file_name || folder.name || 'Document') : (folder.name || folder.file_name)}</h3>
                <p className="text-xs text-gray-500"> Updated {transformDateToDDMMYY(folder.date_created ? folder.date_created : folder.timestamp ?  folder.timestamp :  Date.now())}</p>
              </div>
            </>
          ) : (
            <>
              <div className="p-2 bg-blue-50 rounded-lg flex-shrink-0" >
                {!folderEntry ? <File size={32} className='text-blue-600' /> : <Folder size={32} className='text-blue-600' />}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 text-sm truncate">{!folderEntry ? truncatedFile(folder.file_name || folder.name || 'Document') : (folder.name || folder.file_name)}</h3>
                <p className="text-xs text-gray-500">Updated {transformDateToDDMMYY(folder.date_created ? folder.date_created : folder.timestamp ?  folder.timestamp :  Date.now())}</p>
              </div>
              {!folderEntry && (
                <Download size={16} className="text-gray-400 flex-shrink-0" />
              )}
            </>
          )}
        </div>
        );
      })}
    </div>
    }
  }
  

  return (
    <div className="w-full h-full bg-[#F9FAFB] p-4 sm:p-6">
      <div className="w-full">
        {/* White background container wrapping tabs, controls, and content */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
          {/* Document Space Switcher */}
          <div className="flex items-center gap-2 px-5 pt-4 border-b border-gray-100 overflow-x-auto">
            {[
              { id: 'all', label: 'All Authorized' },
              { id: 'project_space', label: 'Project Space' },
              { id: 'team_space', label: 'Team Space' },
              { id: 'completed_work', label: 'Completed Work' },
            ].map((space) => (
              <button
                key={space.id}
                type="button"
                onClick={() => setActiveSpace(space.id)}
                className={`px-3 py-2 text-xs font-medium border-b-2 whitespace-nowrap transition cursor-pointer ${
                  activeSpace === space.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
              >
                {space.label}
              </button>
            ))}
          </div>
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
            {activeSpace !== 'completed_work' && (
              <div className="flex items-center gap-2">
                {capabilities?.upload !== false && (
                  <button
                    type="button"
                    onClick={() => setIsModlOpen(true)}
                    className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm ml-2 cursor-pointer"
                  >
                    <Plus size={18} />
                    New File
                  </button>
                )}

                {capabilities?.create_folder !== false && (
                  <button
                    type="button"
                    onClick={() => setFolderModal(true)}
                    className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm ml-2 cursor-pointer"
                  >
                    <Plus size={18} />
                    New Folder
                  </button>
                )}
              </div>
            )}
          </div>

        <Modal open={isModalOpen} onClose={closeModal} type={'m'} modalTitle={'File Upload'}>
                  <div className='px-4'>
                      <form ref={formRef} onSubmit={handleFileUpload}>
                          <div className='flex flex-col gap-1'>
                              <label htmlFor="scope" className='font-semibold'>Destination Space</label>
                              <input type="text" className='border border-gray-400 p-2 rounded-xl disabled:cursor-not-allowed'
                                  placeholder='Document scope...' value={`${resolvedWriteTarget.scope} (${resolvedWriteTarget.category})`} disabled={true} />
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
                Destination Space
              </label>
              <input type="text" className='border border-gray-300 p-2 rounded-lg disabled:cursor-not-allowed ' value={`${resolvedWriteTarget.scope} (${resolvedWriteTarget.category})`} disabled={true} />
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