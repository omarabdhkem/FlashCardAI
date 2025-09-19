import PDFUpload from '../PDFUpload'

export default function PDFUploadExample() {
  return (
    <div className="p-4 max-w-4xl mx-auto">
      <PDFUpload 
        maxFiles={5}
        onFilesProcessed={(files) => {
          console.log('Files processed:', files.length)
        }}
      />
    </div>
  )
}