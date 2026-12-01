import { ChatHeader } from './components/ChatHeader'
import { ConnectionAlert } from './components/ConnectionAlert'
import { MessageInput } from './components/MessageInput'
import { MessageList } from './components/MessageList'
import { CHANNEL_NAME } from './constants/chat'
import { useChat } from './hooks/useChat'
import { ConnectionStatus } from './hooks/useSocketChat'
import styles from './App.module.css'

function App() {
  const { messages, sendMessage, likeMessage, clearChat, connection } = useChat()
  const isOffline = connection.status !== ConnectionStatus.CONNECTED

  return (
    <div className={styles.page}>
      <main className={styles.chat}>
        <ChatHeader
          channel={CHANNEL_NAME}
          messageCount={messages.length}
          connection={connection}
          onClear={clearChat}
        />
        <ConnectionAlert message={connection.error} />
        <MessageList messages={messages} onLike={likeMessage} />
        <MessageInput channel={CHANNEL_NAME} onSend={sendMessage} offline={isOffline} />
      </main>
    </div>
  )
}

export default App
