import { useState, useRef, useEffect } from 'react'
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
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = () => {
    if (!inputMessage.trim() || !isConnected) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date(),
      isArabic: /[\u0600-\u06FF]/.test(inputMessage) // Simple Arabic detection
    }

    setMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setIsTyping(true)

    console.log('Message sent:', inputMessage)
    onSendMessage?.(inputMessage)

    // Simulate AI response
    setTimeout(() => {
      const aiResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: userMessage.isArabic 
          ? 'هذا مثال على رد الذكاء الاصطناعي. في التطبيق الحقيقي، سيقوم Gemini بالرد على سؤالك بتفصيل أكثر حول موضوع التكنولوجيا الحيوية.'
          : 'This is a sample AI response. In the real app, Gemini would provide detailed answers about biotechnology concepts, explain complex terms, and help with your studies.',
        timestamp: new Date(),
        isArabic: userMessage.isArabic
      }
      
      setMessages(prev => [...prev, aiResponse])
      setIsTyping(false)
    }, 2000)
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
        {isTyping && (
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
            disabled={!inputMessage.trim() || !isConnected}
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