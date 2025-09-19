import { useState, useEffect } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { apiRequest, queryClient } from '@/lib/queryClient'
import { useToast } from '@/hooks/use-toast'
import { isUnauthorizedError } from '@/lib/authUtils'
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import AppSidebar from '@/components/AppSidebar'
import FlashCard, { FlashCardData } from '@/components/FlashCard'
import PDFUpload from '@/components/PDFUpload'
import ChatInterface from '@/components/ChatInterface'
import ThemeToggle from '@/components/ThemeToggle'
import { 
  BookOpen, 
  Upload, 
  MessageSquare, 
  Brain,
  TrendingUp,
  Wifi,
  WifiOff
} from 'lucide-react'

// Interface for API data
interface StudySet {
  id: string
  title: string
  description: string
  subject: string
  flashcards: FlashCardData[]
}

interface ChatResponse {
  response: string
  messageId: string
}

interface HomeProps {
  userName?: string
}

export default function Home({ userName = "Student" }: HomeProps) {
  const [currentPage, setCurrentPage] = useState('flashcards')
  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const [selectedStudySetId, setSelectedStudySetId] = useState<string | null>(null)
  const { toast } = useToast()
  const [isOffline, setIsOffline] = useState(!navigator.onLine)

  // Check online status
  useEffect(() => {
    const handleOnline = () => setIsOffline(false)
    const handleOffline = () => setIsOffline(true)
    
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Fetch study sets
  const { data: studySets = [], isLoading: studySetsLoading } = useQuery({
    queryKey: ['/api/study-sets'],
    enabled: !isOffline,
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        })
        setTimeout(() => {
          window.location.href = "/api/login"
        }, 500)
      }
    }
  })

  // Get current study set and flashcards
  const currentStudySet = studySets.find((set: StudySet) => set.id === selectedStudySetId) || studySets[0]
  const flashcards = currentStudySet?.flashcards || []
  
  // Auto-select first study set when data loads
  useEffect(() => {
    if (studySets.length > 0 && !selectedStudySetId) {
      setSelectedStudySetId(studySets[0].id)
    }
  }, [studySets, selectedStudySetId])

  const studyStats = {
    cardsStudied: flashcards.length * 3, // Mock calculation
    studyStreak: 5,
    accuracy: 89
  }

  const handlePageNavigation = (page: string) => {
    setCurrentPage(page)
    console.log('Switched to page:', page)
  }

  const handleNextCard = () => {
    if (currentCardIndex < flashcards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1)
    }
  }

  const handlePreviousCard = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex(currentCardIndex - 1)
    }
  }

  const handleStudySetChange = (studySetId: string) => {
    setSelectedStudySetId(studySetId)
    setCurrentCardIndex(0)
    console.log('Switched to study set:', studySetId)
  }

  const renderPageContent = () => {
    switch (currentPage) {
      case 'upload':
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <h1 className="text-2xl font-bold" data-testid="page-title">Upload Study Materials</h1>
              <p className="text-muted-foreground">
                Upload PDF files to automatically generate flashcards with AI
              </p>
            </div>
            <PDFUpload 
              maxFiles={5}
              onFilesProcessed={(files) => console.log('Files processed:', files)}
            />
          </div>
        )

      case 'chat':
        return (
          <div className="space-y-6 h-full">
            <div className="space-y-2">
              <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="page-title">
                <Brain className="w-6 h-6" />
                AI Study Assistant
              </h1>
              <p className="text-muted-foreground">
                Chat with Gemini AI about biotechnology concepts and study materials
              </p>
            </div>
            <div className="flex-1 min-h-[600px]">
              <Card className="h-full">
                <ChatInterface 
                  isConnected={!isOffline}
                  userName={userName}
                  onSendMessage={(message) => console.log('Chat message:', message)}
                />
              </Card>
            </div>
          </div>
        )

      case 'progress':
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="page-title">
                <TrendingUp className="w-6 h-6" />
                Your Progress
              </h1>
              <p className="text-muted-foreground">
                Track your learning achievements and study patterns
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="p-6">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Cards Studied</p>
                  <p className="text-3xl font-bold text-primary">{studyStats.cardsStudied}</p>
                </div>
              </Card>
              
              <Card className="p-6">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Study Streak</p>
                  <p className="text-3xl font-bold text-secondary">{studyStats.studyStreak} days</p>
                </div>
              </Card>
              
              <Card className="p-6">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Accuracy</p>
                  <p className="text-3xl font-bold text-green-600">{studyStats.accuracy}%</p>
                </div>
              </Card>
            </div>
          </div>
        )

      default: // flashcards
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="page-title">
                  <BookOpen className="w-6 h-6" />
                  Biotechnology Flashcards
                </h1>
                <p className="text-muted-foreground">
                  Study bilingual flashcards generated from your PDF materials
                </p>
              </div>
              
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="gap-1">
                  {isOffline ? <WifiOff className="w-3 h-3" /> : <Wifi className="w-3 h-3" />}
                  {isOffline ? "Offline Available" : "Online"}
                </Badge>
              </div>
            </div>

            {studySetsLoading ? (
              <Card className="p-12 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading your study materials...</p>
              </Card>
            ) : flashcards.length > 0 ? (
              <div className="space-y-4">
                {studySets.length > 1 && (
                  <div className="flex flex-wrap gap-2">
                    {studySets.map((studySet: StudySet) => (
                      <Button
                        key={studySet.id}
                        variant={selectedStudySetId === studySet.id ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleStudySetChange(studySet.id)}
                        data-testid={`button-studyset-${studySet.id}`}
                      >
                        {studySet.title}
                      </Button>
                    ))}
                  </div>
                )}
                <FlashCard
                  card={flashcards[currentCardIndex]}
                  currentIndex={currentCardIndex + 1}
                  totalCards={flashcards.length}
                  onNext={handleNextCard}
                  onPrevious={handlePreviousCard}
                  showNavigation={true}
                />
              </div>
            ) : (
              <Card className="p-12 text-center">
                <Upload className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  {studySets.length === 0 ? 'No study sets yet' : 'No flashcards in this set'}
                </h3>
                <p className="text-muted-foreground mb-6">
                  {studySets.length === 0 
                    ? 'Upload PDF files to generate your first set of study cards'
                    : 'This study set is empty. Try uploading more materials.'}
                </p>
                <Button onClick={() => setCurrentPage('upload')}>
                  Upload Materials
                </Button>
              </Card>
            )}
          </div>
        )
    }
  }

  const sidebarStyle = {
    "--sidebar-width": "18rem",
    "--sidebar-width-icon": "4rem",
  }

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex h-screen w-full" data-testid="app-container">
        <AppSidebar 
          currentPage={currentPage}
          onNavigate={handlePageNavigation}
          userName={userName}
          isOffline={isOffline}
        />
        
        <div className="flex flex-col flex-1">
          {/* Header */}
          <header className="flex items-center justify-between p-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex items-center gap-4">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <div className="hidden sm:block">
                <h2 className="font-semibold text-lg">AI Flashcard Studio</h2>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button variant="outline" size="sm" className="gap-2">
                <MessageSquare className="w-4 h-4" />
                <span className="hidden sm:inline">Quick Chat</span>
              </Button>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 overflow-auto p-6 bg-background">
            {renderPageContent()}
          </main>
        </div>
      </div>
    </SidebarProvider>
  )
}