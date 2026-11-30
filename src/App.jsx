import { ChatHeader } from './components/ChatHeader'
import { CHANNEL_NAME } from './constants/chat'
import styles from './App.module.css'

function App() {
  return (
    <div className={styles.page}>
      <main className={styles.chat}>
        <ChatHeader channel={CHANNEL_NAME} />
      </main>
    </div>
  )
}

export default App
