import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Brain, BookOpen, Languages, Upload, MessageSquare, Zap } from 'lucide-react'
import ThemeToggle from '@/components/ThemeToggle'

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Brain className="w-8 h-8 text-primary" />
              <span className="text-xl font-bold">AI Flashcard Studio</span>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button asChild data-testid="button-login">
                <a href="/api/login">Sign In</a>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-16">
        <div className="text-center max-w-4xl mx-auto space-y-8">
          <div className="space-y-4">
            <Badge variant="outline" className="gap-1 text-sm">
              <Zap className="w-3 h-3" />
              Powered by Gemini AI
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              Smart Flashcards for
              <span className="block text-primary">Biotechnology Students</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Transform your PDF study materials into intelligent bilingual flashcards. 
              Study in Arabic and English with AI-powered learning assistance.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="gap-2" asChild data-testid="button-get-started">
              <a href="/api/login">
                <Brain className="w-5 h-5" />
                Get Started Free
              </a>
            </Button>
            <Button size="lg" variant="outline" className="gap-2">
              <BookOpen className="w-5 h-5" />
              Learn More
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 max-w-6xl mx-auto">
          <Card className="p-6 text-center space-y-4 hover-elevate">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto">
              <Upload className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">PDF to Flashcards</h3>
            <p className="text-muted-foreground">
              Upload your lecture notes, textbooks, or research papers. 
              Our AI extracts key concepts automatically.
            </p>
          </Card>

          <Card className="p-6 text-center space-y-4 hover-elevate">
            <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mx-auto">
              <Languages className="w-6 h-6 text-secondary" />
            </div>
            <h3 className="text-xl font-semibold">Bilingual Learning</h3>
            <p className="text-muted-foreground">
              Every flashcard displays content in both Arabic and English, 
              perfect for international biotechnology students.
            </p>
          </Card>

          <Card className="p-6 text-center space-y-4 hover-elevate">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center mx-auto">
              <MessageSquare className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="text-xl font-semibold">AI Study Assistant</h3>
            <p className="text-muted-foreground">
              Chat with Gemini AI to clarify complex concepts, 
              get explanations, and receive study guidance.
            </p>
          </Card>
        </div>

        {/* Benefits Section */}
        <div className="mt-24 text-center space-y-8">
          <div className="space-y-4">
            <h2 className="text-3xl font-bold">Perfect for Biotechnology Students</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Whether you're studying molecular biology, genetics, biochemistry, or any biotech field, 
              our AI understands your content and creates meaningful study materials.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <Badge variant="secondary" className="p-3 text-sm justify-center">
              Molecular Biology
            </Badge>
            <Badge variant="secondary" className="p-3 text-sm justify-center">
              Genetic Engineering
            </Badge>
            <Badge variant="secondary" className="p-3 text-sm justify-center">
              Biochemistry
            </Badge>
            <Badge variant="secondary" className="p-3 text-sm justify-center">
              Cell Biology
            </Badge>
          </div>
        </div>

        {/* Call to Action */}
        <div className="mt-24 text-center space-y-6">
          <div className="space-y-4">
            <h2 className="text-3xl font-bold">Start Learning Smarter Today</h2>
            <p className="text-muted-foreground">
              Join students already using AI to accelerate their biotechnology studies.
            </p>
          </div>
          <Button size="lg" className="gap-2" asChild data-testid="button-cta-signup">
            <a href="/api/login">
              <Brain className="w-5 h-5" />
              Sign Up - It's Free
            </a>
          </Button>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t mt-24 py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; 2025 AI Flashcard Studio. Empowering biotechnology education with AI.</p>
        </div>
      </footer>
    </div>
  )
}