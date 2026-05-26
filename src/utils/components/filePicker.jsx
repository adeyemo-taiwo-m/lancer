
import { Paperclip } from "lucide-react"


const FilePicker = ({disabled, picker}) => {
  const {fileInputRef, onFileChanged, onFileTriggered, selectedFile, onFileRemove} = picker;
  return (
    <div>

    {selectedFile && <div className="bg-white rounded-xl 
      -top-[71px] z-10
      w-[30vw] px-4 py-2 absolute transition-all duration-200">
      <span 
      onClick={onFileRemove}
      className="flex items-center justify-center">
        {selectedFile?.name}
      </span>
    </div> }
        <input type="file" ref={fileInputRef}  accept=".doc, .docx, .pdf, .csv"
          onChange={onFileChanged} className="hidden" />

        <button 
            disabled={disabled}
            onClick={onFileTriggered}
            className="flex items-center justify-center hover:text-gray-700 transition-colors disabled:text-gray-300 cursor-pointer disabled:cursor-not-allowed text-gray-500"
            title="Attach file"
        >
            <Paperclip size={20} />
        </button>
    </div>
  )
}

export default FilePicker