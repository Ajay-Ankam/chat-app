import { ChatHeader } from './components/ChatHeader'
import { MessageInput } from './components/MessageInput'
import { CHANNEL_NAME } from './constants/chat'
import { useChat } from './hooks/useChat'
import styles from './App.module.css'

function App() {
  const { sendMessage } = useChat()

  return (
    <div className={styles.page}>
      <main className={styles.chat}>
        <ChatHeader channel={CHANNEL_NAME} />
        <div className={styles.thread} />
        <MessageInput channel={CHANNEL_NAME} onSend={sendMessage} />
      </main>
    </div>
  )
}

export default App
