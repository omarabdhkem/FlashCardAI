import { useState, useCallback } from 'react'
import { useMutation } from '@tanstack/react-query'
import { apiRequest, queryClient } from '@/lib/queryClient'
import { useToast } from '@/hooks/use-toast'
import { isUnauthorizedError } from '@/lib/authUtils'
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
  onFilesProcessed?: (result: any) => void
  maxFiles?: number
}

export default function PDFUpload({ onFilesProcessed, maxFiles = 5 }: PDFUploadProps) {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const { toast } = useToast()

  // PDF processing mutation
  const processPDFMutation = useMutation({
    mutationFn: async ({ file, title, subject }: { file: File, title?: string, subject?: string }) => {
      const formData = new FormData()
      formData.append('pdf', file)
      if (title) formData.append('title', title)
      if (subject) formData.append('subject', subject)
      
      return await apiRequest('/api/upload-pdf', {
        method: 'POST',
        body: formData
      })
    },
    onSuccess: (result, { file }) => {
      setUploadedFiles(prev => 
        prev.map(f => 
          f.file.name === file.name
            ? { ...f, status: 'completed' }
            : f
        )
      )
      
      toast({
        title: "Success!",
        description: `Generated ${result.flashcards.length} flashcards from ${file.name}`,
        variant: "default",
      })
      
      // Invalidate study sets cache to refresh data
      queryClient.invalidateQueries({ queryKey: ['/api/study-sets'] })
      onFilesProcessed?.(result)
    },
    onError: (error: Error, { file }) => {
      setUploadedFiles(prev => 
        prev.map(f => 
          f.file.name === file.name
            ? { ...f, status: 'error' }
            : f
        )
      )
      
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        })
        setTimeout(() => {
          window.location.href = "/api/login"
        }, 500)
        return
      }
      
      toast({
        title: "Upload Failed",
        description: error.message || `Failed to process ${file.name}`,
        variant: "destructive",
      })
    }
  })

  const onDrop = useCallback((acceptedFiles: File[]) => {
    console.log('Files dropped:', acceptedFiles.length)
    
    const newFiles: UploadedFile[] = acceptedFiles.map(file => ({
      file,
      progress: 0,
      status: 'uploading' as const,
      id: Math.random().toString(36).substr(2, 9)
    }))

    setUploadedFiles(prev => [...prev, ...newFiles])

    // Process each file with real API
    newFiles.forEach(uploadedFile => {
      // Start processing immediately
      setUploadedFiles(prev => 
        prev.map(f => 
          f.id === uploadedFile.id
            ? { ...f, status: 'processing', progress: 100 }
            : f
        )
      )
      
      // Extract subject from filename or use default
      const subject = extractSubjectFromFilename(uploadedFile.file.name)
      
      processPDFMutation.mutate({
        file: uploadedFile.file,
        subject
      })
    })
  }, [processPDFMutation])
  
  // Helper function to extract subject from filename
  const extractSubjectFromFilename = (filename: string): string => {
    const name = filename.toLowerCase()
    if (name.includes('biology') || name.includes('bio')) return 'Biology'
    if (name.includes('chemistry') || name.includes('chem')) return 'Chemistry'
    if (name.includes('genetics') || name.includes('gene')) return 'Genetics'
    if (name.includes('molecular')) return 'Molecular Biology'
    return 'Biotechnology'
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    maxFiles,
    disabled: processPDFMutation.isPending
  })

  const removeFile = (id: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== id))
    console.log('File removed:', id)
  }

  // Remove the old generateFlashcards function as processing happens automatically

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

          {/* Processing Status */}
          {processPDFMutation.isPending && (
            <div className="mt-6 text-center">
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" />
                Processing with Gemini AI...
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  )
}