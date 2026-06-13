import { useRef, useState } from 'react';
import { CloudUpload as CloudUploadIcon, File, Trash2 } from 'lucide-react';
import { truncatedFile } from '../fileTruncate';

const FileDropZone = ({accept, onFileChange}) => {
  //Note that  accept must be passed to pass a file type and the 
  // onFileChange is a function that call handleSetFile in useZone() 
  // hook to set the file that is passed from this class
  //for useage check projectReport.jsx

  const [selectedFile, setSelectedFile] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  // const fileInputRef = useRef(null);

  const pickFile = (e) => {
    e.preventDefault();
    const file = e.target.files[0];
    if (!file) return;
    onFileChange(file);
    setSelectedFile((f) => [...f, file]);
  };

  const handleFileDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer.files[0];
    if (!file) return;
    onFileChange(file)
    setSelectedFile((f) => [...f, file]);
  };

  const handleDeleteFile = (file) => {
    const f = selectedFile.filter((f) => f !== file);
    setSelectedFile(f)
    onFileChange(f);
  };

  return (
    <div
      onDragOver={handleFileDrag}
      onDrop={handleFileDrop}
      onDragEnter={handleFileDrag}
      onDragLeave={handleFileDrag}
      className={`${dragActive ? 'bg-[#f0f8ff]' : 'bg-[#fafafa]'} 
      w-full max-w-[400px] m-auto rounded-xl border border-dashed 
      h-[200px] p-4 mt-3 transition-all duration-300`}
    >
      <div className='flex flex-col items-center justify-center h-full relative'>
        {selectedFile.length === 0 && (
          <div className='flex flex-col items-center justify-center gap-2'>
            <div className='flex items-center justify-center border border-gray-300 rounded-full w-[50px] h-[50px]'>
              <CloudUploadIcon className='text-blue-500' size={20} />
            </div>
            <p className='text-sm text-gray-500 font-bold cursor-pointer' onClick={() => fileInputRef.current?.click()}>
              Select File
            </p>
            <p className='text-xs text-gray-500 font-bold'>Or</p>
            <p className='text-sm text-gray-500 font-bold'>Drag and Drop File</p>
            <input ref={fileInputRef}  type="file" className='hidden' accept={accept} onChange={pickFile} />
          </div>
        )}
        {selectedFile.length > 0 && (
          <div className='group flex flex-col items-center justify-center'>
            <div
              className='absolute inset-0 bg-red-300 rounded-xl items-center transition-colors duration-300 justify-center cursor-pointer hidden group-hover:flex'
              onClick={() => handleDeleteFile(selectedFile[0])}
            >
              <Trash2 size={20} />
            </div>
            <div><File className='text-blue-500' size={50} /></div>
            <div className='text-sm text-gray-600'>{truncatedFile(selectedFile[0].name)}</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FileDropZone;