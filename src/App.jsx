import { ChatHeader } from './components/ChatHeader'
import { MessageInput } from './components/MessageInput'
import { MessageList } from './components/MessageList'
import { CHANNEL_NAME } from './constants/chat'
import { useChat } from './hooks/useChat'
import styles from './App.module.css'

function App() {
  const { messages, sendMessage, likeMessage, clearChat } = useChat()

  return (
    <div className={styles.page}>
      <main className={styles.chat}>
        <ChatHeader
          channel={CHANNEL_NAME}
          messageCount={messages.length}
          onClear={clearChat}
        />
        <MessageList messages={messages} onLike={likeMessage} />
        <MessageInput channel={CHANNEL_NAME} onSend={sendMessage} />
      </main>
    </div>
  )
}

export default App
