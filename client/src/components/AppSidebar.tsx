import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  BookOpen, 
  MessageSquare, 
  Upload, 
  Settings,
  User,
  Brain,
  Languages,
  Download,
  BarChart3
} from "lucide-react"
import ThemeToggle from "./ThemeToggle"

interface AppSidebarProps {
  currentPage?: string
  onNavigate?: (page: string) => void
  userName?: string
  isOffline?: boolean
}

// TODO: remove mock functionality - replace with real user data
const mockStudySets = [
  { id: '1', name: 'Cell Biology Basics', cardCount: 45, isDownloaded: true },
  { id: '2', name: 'Genetic Engineering', cardCount: 32, isDownloaded: true },
  { id: '3', name: 'Protein Synthesis', cardCount: 28, isDownloaded: false }
]

export default function AppSidebar({ 
  currentPage = 'flashcards', 
  onNavigate,
  userName = "Student",
  isOffline = false
}: AppSidebarProps) {
  
  const handleNavigation = (page: string) => {
    onNavigate?.(page)
    console.log('Navigating to:', page)
  }

  const menuItems = [
    {
      title: "Study Cards",
      icon: BookOpen,
      id: "flashcards",
      description: "Review your flashcards"
    },
    {
      title: "Upload PDFs",
      icon: Upload,
      id: "upload",
      description: "Add new study materials"
    },
    {
      title: "AI Chat",
      icon: MessageSquare,
      id: "chat",
      description: "Chat with Gemini AI",
      disabled: isOffline
    },
    {
      title: "Progress",
      icon: BarChart3,
      id: "progress",
      description: "Track your learning"
    },
    {
      title: "Settings",
      icon: Settings,
      id: "settings",
      description: "App preferences"
    }
  ]

  return (
    <Sidebar data-testid="app-sidebar">
      <SidebarContent className="p-4">
        {/* User Profile Section */}
        <SidebarGroup>
          <div className="flex items-center gap-3 p-3 rounded-lg bg-card">
            <Avatar className="w-10 h-10">
              <AvatarFallback className="bg-primary text-primary-foreground">
                <User className="w-5 h-5" />
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm truncate" data-testid="text-username">
                {userName}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant={isOffline ? "destructive" : "secondary"} className="text-xs">
                  {isOffline ? "Offline" : "Online"}
                </Badge>
                <ThemeToggle />
              </div>
            </div>
          </div>
        </SidebarGroup>

        {/* Navigation Menu */}
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center gap-2">
            <Brain className="w-4 h-4" />
            Learning Hub
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton 
                    asChild
                    isActive={currentPage === item.id}
                    data-testid={`nav-${item.id}`}
                  >
                    <button 
                      onClick={() => handleNavigation(item.id)}
                      disabled={item.disabled}
                      className="w-full flex items-center gap-3 p-2 rounded-md disabled:opacity-50"
                    >
                      <item.icon className="w-4 h-4" />
                      <div className="flex-1 text-left">
                        <div className="font-medium text-sm">{item.title}</div>
                        <div className="text-xs text-muted-foreground">{item.description}</div>
                      </div>
                      {item.disabled && isOffline && (
                        <Badge variant="outline" className="text-xs">Offline</Badge>
                      )}
                    </button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Study Sets */}
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            Your Study Sets
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mockStudySets.map((set) => (
                <SidebarMenuItem key={set.id}>
                  <SidebarMenuButton asChild>
                    <button 
                      onClick={() => console.log('Opening study set:', set.name)}
                      className="w-full flex items-center gap-2 p-2 rounded-md text-left"
                      data-testid={`studyset-${set.id}`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm truncate">{set.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {set.cardCount} cards
                        </div>
                      </div>
                      {set.isDownloaded && (
                        <Download className="w-3 h-3 text-green-500" />
                      )}
                    </button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Language Toggle */}
        <SidebarGroup className="mt-auto">
          <Button variant="outline" className="w-full gap-2" data-testid="button-language-toggle">
            <Languages className="w-4 h-4" />
            العربية / English
          </Button>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}