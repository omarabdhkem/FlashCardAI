import ChatInterface from '../ChatInterface'

export default function ChatInterfaceExample() {
  return (
    <div className="h-[600px] w-full max-w-2xl mx-auto border rounded-lg">
      <ChatInterface 
        isConnected={true}
        userName="Ahmed"
        onSendMessage={(message) => {
          console.log('Chat message sent:', message)
        }}
      />
    </div>
  )
}