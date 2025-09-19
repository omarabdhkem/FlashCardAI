import { useState, useRef, useEffect } from 'react'
import { useMutation } from '@tanstack/react-query'
import { apiRequest } from '@/lib/queryClient'
import { useToast } from '@/hooks/use-toast'
import { isUnauthorizedError } from '@/lib/authUtils'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Send, Bot, User, Languages } from 'lucide-react'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  isArabic?: boolean
}

interface ChatResponse {
  response: string
  messageId: string
}

interface ChatInterfaceProps {
  onSendMessage?: (message: string) => void
  isConnected?: boolean
  userName?: string
}

export default function ChatInterface({ 
  onSendMessage,
  isConnected = true,
  userName = "Student"
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I\'m your AI study assistant powered by Gemini. I can help you understand biotechnology concepts, explain flashcards, and answer questions in both English and Arabic. How can I help you today?',
      timestamp: new Date(Date.now() - 1000 * 60 * 5),
      isArabic: false
    },
    {
      id: '2',
      role: 'assistant',
      content: 'مرحباً! أنا مساعدك الدراسي الذكي. يمكنني مساعدتك في فهم مفاهيم التكنولوجيا الحيوية وشرح البطاقات التعليمية والإجابة على أسئلتك باللغتين العربية والإنجليزية.',
      timestamp: new Date(Date.now() - 1000 * 60 * 4),
      isArabic: true
    }
  ])
  const [inputMessage, setInputMessage] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()

  // Chat mutation for sending messages
  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      return await apiRequest('/api/chat', {
        method: 'POST',
        body: { message }
      })
    },
    onSuccess: (data: ChatResponse) => {
      setMessages(prev => [...prev, {
        id: data.messageId,
        role: 'assistant',
        content: data.response,
        timestamp: new Date(),
        isArabic: /[\u0600-\u06FF]/.test(data.response)
      }])
    },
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
        return
      }
      
      toast({
        title: "Chat Error",
        description: error.message || "Failed to send message",
        variant: "destructive",
      })
    }
  })

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = () => {
    if (!inputMessage.trim() || !isConnected || chatMutation.isPending) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date(),
      isArabic: /[\u0600-\u06FF]/.test(inputMessage) // Simple Arabic detection
    }

    setMessages(prev => [...prev, userMessage])
    const messageToSend = inputMessage
    setInputMessage('')

    console.log('Message sent:', messageToSend)
    onSendMessage?.(messageToSend)

    // Send to real API
    chatMutation.mutate(messageToSend)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className="flex flex-col h-full" data-testid="chat-interface">
      {/* Chat Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="w-8 h-8">
              <AvatarFallback className="bg-secondary">
                <Bot className="w-4 h-4" />
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-semibold text-sm">Gemini AI Assistant</h3>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-xs text-muted-foreground">
                  {isConnected ? 'Connected' : 'Offline'}
                </span>
              </div>
            </div>
          </div>
          
          <Badge variant="outline" className="gap-1">
            <Languages className="w-3 h-3" />
            AR/EN
          </Badge>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4" data-testid="messages-container">
        {messages.map(message => (
          <div
            key={message.id}
            className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            data-testid={`message-${message.role}-${message.id}`}
          >
            {message.role === 'assistant' && (
              <Avatar className="w-8 h-8 mt-1">
                <AvatarFallback className="bg-secondary">
                  <Bot className="w-4 h-4" />
                </AvatarFallback>
              </Avatar>
            )}

            <div className={`max-w-[80%] space-y-1 ${message.role === 'user' ? 'order-1' : ''}`}>
              <Card className={`p-3 ${
                message.role === 'user' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-card'
              }`}>
                <p 
                  className={`text-sm leading-relaxed ${message.isArabic ? 'text-right' : 'text-left'}`}
                  dir={message.isArabic ? 'rtl' : 'ltr'}
                >
                  {message.content}
                </p>
              </Card>
              
              <p className={`text-xs text-muted-foreground ${
                message.role === 'user' ? 'text-right' : 'text-left'
              }`}>
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>

            {message.role === 'user' && (
              <Avatar className="w-8 h-8 mt-1">
                <AvatarFallback className="bg-primary">
                  <User className="w-4 h-4" />
                </AvatarFallback>
              </Avatar>
            )}
          </div>
        ))}

        {/* Typing Indicator */}
        {chatMutation.isPending && (
          <div className="flex gap-3 justify-start">
            <Avatar className="w-8 h-8 mt-1">
              <AvatarFallback className="bg-secondary">
                <Bot className="w-4 h-4" />
              </AvatarFallback>
            </Avatar>
            <Card className="p-3 bg-card">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-muted-foreground rounded-full animate-pulse" />
                <div className="w-2 h-2 bg-muted-foreground rounded-full animate-pulse delay-100" />
                <div className="w-2 h-2 bg-muted-foreground rounded-full animate-pulse delay-200" />
              </div>
            </Card>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 border-t">
        <div className="flex gap-3 items-end">
          <div className="flex-1">
            <Textarea
              placeholder={isConnected ? "Ask me about biotechnology, flashcards, or anything... اسألني عن التكنولوجيا الحيوية..." : "Connect to internet to chat..."}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={!isConnected}
              className="min-h-[44px] max-h-32 resize-none"
              data-testid="input-message"
            />
          </div>
          
          <Button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || !isConnected || chatMutation.isPending}
            size="icon"
            className="mb-1"
            data-testid="button-send-message"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        
        {!isConnected && (
          <p className="text-xs text-muted-foreground mt-2 text-center">
            Chat requires internet connection to communicate with Gemini AI
          </p>
        )}
      </div>
    </div>
  )
}