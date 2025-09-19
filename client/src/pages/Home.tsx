import { useState } from 'react'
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

// TODO: remove mock functionality - replace with real data from backend
const mockFlashcards: FlashCardData[] = [
  {
    id: '1',
    englishText: 'DNA (Deoxyribonucleic acid) is a double-stranded nucleic acid that carries genetic information in living organisms. It consists of four bases: adenine (A), thymine (T), guanine (G), and cytosine (C).',
    arabicText: 'الحمض النووي (DNA) هو حمض نووي مزدوج الخيط يحمل المعلومات الوراثية في الكائنات الحية. يتكون من أربع قواعد: الأدنين (A) والثايمين (T) والجوانين (G) والسايتوزين (C).',
    subject: 'Molecular Biology'
  },
  {
    id: '2',
    englishText: 'Protein synthesis is the process by which cells build proteins using the genetic information encoded in DNA and carried by RNA. It involves transcription and translation.',
    arabicText: 'تخليق البروتين هو العملية التي تقوم بها الخلايا ببناء البروتينات باستخدام المعلومات الوراثية المشفرة في الحمض النووي والمحمولة بواسطة الحمض النووي الريبي. تتضمن عمليتي النسخ والترجمة.',
    subject: 'Biochemistry'
  },
  {
    id: '3',
    englishText: 'CRISPR-Cas9 is a revolutionary gene-editing technology that allows scientists to make precise changes to DNA. It uses guide RNA to target specific DNA sequences.',
    arabicText: 'تقنية CRISPR-Cas9 هي تقنية ثورية لتحرير الجينات تسمح للعلماء بإجراء تغييرات دقيقة على الحمض النووي. تستخدم الحمض النووي الريبي الموجه لاستهداف تسلسلات محددة من الحمض النووي.',
    subject: 'Genetic Engineering'
  }
]

interface HomeProps {
  userName?: string
  isOffline?: boolean
}

export default function Home({ userName = "Student", isOffline = false }: HomeProps) {
  const [currentPage, setCurrentPage] = useState('flashcards')
  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const [studyStats] = useState({
    cardsStudied: 127,
    studyStreak: 5,
    accuracy: 89
  })

  const handlePageNavigation = (page: string) => {
    setCurrentPage(page)
    console.log('Switched to page:', page)
  }

  const handleNextCard = () => {
    if (currentCardIndex < mockFlashcards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1)
    }
  }

  const handlePreviousCard = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex(currentCardIndex - 1)
    }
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

            {mockFlashcards.length > 0 ? (
              <FlashCard
                card={mockFlashcards[currentCardIndex]}
                currentIndex={currentCardIndex + 1}
                totalCards={mockFlashcards.length}
                onNext={handleNextCard}
                onPrevious={handlePreviousCard}
                showNavigation={true}
              />
            ) : (
              <Card className="p-12 text-center">
                <Upload className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No flashcards yet</h3>
                <p className="text-muted-foreground mb-6">
                  Upload PDF files to generate your first set of study cards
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