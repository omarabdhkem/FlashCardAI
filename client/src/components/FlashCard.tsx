import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, RotateCw } from 'lucide-react'

export interface FlashCardData {
  id: string
  englishText: string
  arabicText: string
  subject?: string
  imageUrl?: string
}

interface FlashCardProps {
  card: FlashCardData
  onNext?: () => void
  onPrevious?: () => void
  showNavigation?: boolean
  currentIndex?: number
  totalCards?: number
}

export default function FlashCard({ 
  card, 
  onNext, 
  onPrevious, 
  showNavigation = true,
  currentIndex = 1,
  totalCards = 1
}: FlashCardProps) {
  const [isFlipped, setIsFlipped] = useState(false)

  const handleFlip = () => {
    setIsFlipped(!isFlipped)
    console.log(`Card ${isFlipped ? 'flipped back' : 'flipped'} - showing ${isFlipped ? 'English' : 'Arabic'}`)
  }

  const handleNext = () => {
    setIsFlipped(false) // Reset flip state when moving to next card
    onNext?.()
    console.log('Next card triggered')
  }

  const handlePrevious = () => {
    setIsFlipped(false) // Reset flip state when moving to previous card
    onPrevious?.()
    console.log('Previous card triggered')
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4" data-testid="flashcard-container">
      {/* Card Counter */}
      {showNavigation && (
        <div className="text-center text-sm text-muted-foreground" data-testid="text-card-counter">
          {currentIndex} of {totalCards}
        </div>
      )}

      {/* Main Card */}
      <Card 
        className="relative min-h-[400px] p-8 cursor-pointer transition-all duration-300 hover-elevate"
        onClick={handleFlip}
        data-testid="card-flashcard"
      >
        <div className={`transition-opacity duration-300 ${isFlipped ? 'opacity-0 absolute inset-8' : 'opacity-100'}`}>
          {/* English Side */}
          <div className="space-y-6">
            <div className="text-right">
              <span className="px-2 py-1 bg-primary/10 text-primary rounded-md text-xs font-medium">
                English
              </span>
            </div>
            
            {card.imageUrl && (
              <div className="w-full h-48 rounded-md bg-muted flex items-center justify-center">
                <img 
                  src={card.imageUrl} 
                  alt="Flashcard visual" 
                  className="max-w-full max-h-full object-contain"
                />
              </div>
            )}
            
            <div className="text-left">
              <p className="text-lg leading-relaxed" data-testid="text-english-content">
                {card.englishText}
              </p>
            </div>

            <div className="flex items-center justify-center mt-8">
              <Button variant="outline" size="sm" className="gap-2">
                <RotateCw className="w-4 h-4" />
                Flip to Arabic
              </Button>
            </div>
          </div>
        </div>

        <div className={`transition-opacity duration-300 ${isFlipped ? 'opacity-100' : 'opacity-0 absolute inset-8'}`}>
          {/* Arabic Side */}
          <div className="space-y-6" dir="rtl">
            <div className="text-left">
              <span className="px-2 py-1 bg-secondary/10 text-secondary rounded-md text-xs font-medium">
                العربية
              </span>
            </div>
            
            {card.imageUrl && (
              <div className="w-full h-48 rounded-md bg-muted flex items-center justify-center">
                <img 
                  src={card.imageUrl} 
                  alt="صورة البطاقة التعليمية" 
                  className="max-w-full max-h-full object-contain"
                />
              </div>
            )}
            
            <div className="text-right">
              <p className="text-lg leading-relaxed" data-testid="text-arabic-content">
                {card.arabicText}
              </p>
            </div>

            <div className="flex items-center justify-center mt-8">
              <Button variant="outline" size="sm" className="gap-2">
                <RotateCw className="w-4 h-4" />
                اعرض الإنجليزية
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Navigation Controls */}
      {showNavigation && (
        <div className="flex items-center justify-between">
          <Button 
            variant="outline" 
            size="default" 
            onClick={handlePrevious}
            disabled={currentIndex === 1}
            className="gap-2"
            data-testid="button-previous-card"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </Button>

          <div className="flex gap-2">
            {Array.from({ length: Math.min(totalCards, 5) }, (_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full transition-colors ${
                  i + 1 === currentIndex ? 'bg-primary' : 'bg-muted'
                }`}
                data-testid={`indicator-card-${i + 1}`}
              />
            ))}
            {totalCards > 5 && <span className="text-muted-foreground text-xs">...</span>}
          </div>

          <Button 
            variant="outline" 
            size="default" 
            onClick={handleNext}
            disabled={currentIndex === totalCards}
            className="gap-2"
            data-testid="button-next-card"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  )
}