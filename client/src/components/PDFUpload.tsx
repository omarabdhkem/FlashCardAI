import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Upload, File, CheckCircle, XCircle, Loader2 } from 'lucide-react'

interface UploadedFile {
  file: File
  progress: number
  status: 'uploading' | 'processing' | 'completed' | 'error'
  id: string
}

interface PDFUploadProps {
  onFilesProcessed?: (files: UploadedFile[]) => void
  maxFiles?: number
}

export default function PDFUpload({ onFilesProcessed, maxFiles = 5 }: PDFUploadProps) {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [isProcessing, setIsProcessing] = useState(false)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    console.log('Files dropped:', acceptedFiles.length)
    
    const newFiles: UploadedFile[] = acceptedFiles.map(file => ({
      file,
      progress: 0,
      status: 'uploading' as const,
      id: Math.random().toString(36).substr(2, 9)
    }))

    setUploadedFiles(prev => [...prev, ...newFiles])

    // Simulate upload and processing
    newFiles.forEach(uploadedFile => {
      // Simulate upload progress
      const uploadInterval = setInterval(() => {
        setUploadedFiles(prev => 
          prev.map(f => 
            f.id === uploadedFile.id && f.progress < 100
              ? { ...f, progress: f.progress + 10 }
              : f
          )
        )
      }, 200)

      // Complete upload and start processing
      setTimeout(() => {
        clearInterval(uploadInterval)
        setUploadedFiles(prev => 
          prev.map(f => 
            f.id === uploadedFile.id
              ? { ...f, progress: 100, status: 'processing' }
              : f
          )
        )

        // Simulate AI processing
        setTimeout(() => {
          setUploadedFiles(prev => 
            prev.map(f => 
              f.id === uploadedFile.id
                ? { ...f, status: 'completed' }
                : f
            )
          )
        }, 3000)
      }, 2000)
    })

    onFilesProcessed?.(newFiles)
  }, [onFilesProcessed])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    maxFiles,
    disabled: isProcessing
  })

  const removeFile = (id: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== id))
    console.log('File removed:', id)
  }

  const generateFlashcards = () => {
    setIsProcessing(true)
    console.log('Generating flashcards from uploaded files...')
    
    // Simulate processing
    setTimeout(() => {
      setIsProcessing(false)
      console.log('Flashcards generated successfully!')
    }, 2000)
  }

  return (
    <div className="space-y-6" data-testid="pdf-upload-container">
      {/* Upload Zone */}
      <Card 
        {...getRootProps()} 
        className={`p-8 border-2 border-dashed cursor-pointer transition-all hover-elevate ${
          isDragActive ? 'border-primary bg-primary/5' : 'border-muted'
        }`}
        data-testid="dropzone-upload"
      >
        <input {...getInputProps()} />
        <div className="text-center space-y-4">
          <Upload className="w-12 h-12 mx-auto text-muted-foreground" />
          <div>
            <h3 className="font-semibold text-lg mb-2">
              {isDragActive ? 'Drop your PDF files here...' : 'Upload PDF Files'}
            </h3>
            <p className="text-muted-foreground mb-4">
              Drag & drop PDF files here, or click to select files
            </p>
            <p className="text-sm text-muted-foreground">
              Maximum {maxFiles} files • PDF format only • AI will extract content automatically
            </p>
          </div>
        </div>
      </Card>

      {/* Uploaded Files List */}
      {uploadedFiles.length > 0 && (
        <Card className="p-6">
          <h3 className="font-semibold text-lg mb-4" data-testid="text-uploaded-files-title">
            Uploaded Files ({uploadedFiles.length})
          </h3>
          
          <div className="space-y-4">
            {uploadedFiles.map(uploadedFile => (
              <div key={uploadedFile.id} className="flex items-center gap-4 p-4 rounded-lg border">
                <File className="w-8 h-8 text-secondary flex-shrink-0" />
                
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate" data-testid={`text-filename-${uploadedFile.id}`}>
                    {uploadedFile.file.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {(uploadedFile.file.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                  
                  {uploadedFile.status === 'uploading' && (
                    <div className="mt-2">
                      <Progress value={uploadedFile.progress} className="h-2" />
                      <p className="text-xs text-muted-foreground mt-1">
                        Uploading... {uploadedFile.progress}%
                      </p>
                    </div>
                  )}
                  
                  {uploadedFile.status === 'processing' && (
                    <div className="mt-2 flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <p className="text-xs text-secondary">Processing with AI...</p>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {uploadedFile.status === 'completed' && (
                    <CheckCircle className="w-6 h-6 text-green-500" data-testid={`icon-completed-${uploadedFile.id}`} />
                  )}
                  
                  {uploadedFile.status === 'error' && (
                    <XCircle className="w-6 h-6 text-red-500" />
                  )}
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFile(uploadedFile.id)}
                    data-testid={`button-remove-${uploadedFile.id}`}
                  >
                    <XCircle className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Generate Cards Button */}
          {uploadedFiles.some(f => f.status === 'completed') && (
            <div className="mt-6 text-center">
              <Button 
                onClick={generateFlashcards}
                disabled={isProcessing}
                className="gap-2"
                data-testid="button-generate-flashcards"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating Flashcards...
                  </>
                ) : (
                  'Generate Flashcards with AI'
                )}
              </Button>
            </div>
          )}
        </Card>
      )}
    </div>
  )
}