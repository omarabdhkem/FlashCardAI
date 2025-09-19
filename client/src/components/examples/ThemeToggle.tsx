import ThemeToggle from '../ThemeToggle'

export default function ThemeToggleExample() {
  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-4">
        <span className="text-sm">Toggle Theme:</span>
        <ThemeToggle />
      </div>
      
      <div className="p-4 rounded border">
        <p className="text-sm text-muted-foreground">
          This component automatically detects system theme preferences and saves user choice to localStorage.
        </p>
      </div>
    </div>
  )
}