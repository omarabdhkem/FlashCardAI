import { SidebarProvider } from "@/components/ui/sidebar"
import AppSidebar from '../AppSidebar'

export default function AppSidebarExample() {
  const style = {
    "--sidebar-width": "18rem",
    "--sidebar-width-icon": "4rem",
  }

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-[600px] w-full">
        <AppSidebar 
          currentPage="flashcards"
          userName="أحمد محمد"
          isOffline={false}
          onNavigate={(page) => console.log('Navigation to:', page)}
        />
        <main className="flex-1 p-6 bg-background">
          <h2 className="text-xl font-semibold mb-4">Main Content Area</h2>
          <p className="text-muted-foreground">
            This is where the main app content would be displayed based on sidebar navigation.
          </p>
        </main>
      </div>
    </SidebarProvider>
  )
}