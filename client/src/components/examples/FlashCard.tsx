import FlashCard, { FlashCardData } from '../FlashCard'

const mockCard: FlashCardData = {
  id: '1',
  englishText: 'DNA (Deoxyribonucleic acid) is a double-stranded nucleic acid that carries genetic information in living organisms. It consists of four bases: adenine (A), thymine (T), guanine (G), and cytosine (C).',
  arabicText: 'الحمض النووي (DNA) هو حمض نووي مزدوج الخيط يحمل المعلومات الوراثية في الكائنات الحية. يتكون من أربع قواعد: الأدنين والثايمين والجوانين والسايتوزين.',
  subject: 'Molecular Biology'
}

export default function FlashCardExample() {
  return (
    <div className="p-4">
      <FlashCard 
        card={mockCard}
        currentIndex={1}
        totalCards={10}
        onNext={() => console.log('Moving to next card')}
        onPrevious={() => console.log('Moving to previous card')}
      />
    </div>
  )
}