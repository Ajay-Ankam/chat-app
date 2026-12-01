import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ConnectionStatus } from '../../hooks/useSocketChat'
import { ChatHeader } from './ChatHeader'

const realtime = (status, online = 2) => ({
  mode: 'realtime',
  status,
  online,
  error: null,
})

describe('ChatHeader', () => {
  it('shows members and message count in local mode', () => {
    render(<ChatHeader channel="general" messageCount={1} />)
    expect(screen.getByRole('status')).toHaveTextContent('5 members · 1 message')
  })

  it.each([
    [ConnectionStatus.CONNECTED, 'Live · 2 online · 3 messages'],
    [ConnectionStatus.CONNECTING, 'Connecting…'],
    [ConnectionStatus.DISCONNECTED, 'Offline · reconnecting…'],
  ])('shows the %s realtime status', (status, text) => {
    render(
      <ChatHeader channel="general" messageCount={3} connection={realtime(status)} />,
    )
    expect(screen.getByRole('status')).toHaveTextContent(text)
  })

  it('warns that clearing affects everyone in realtime mode', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
    const onClear = vi.fn()
    render(
      <ChatHeader
        channel="general"
        messageCount={1}
        connection={realtime(ConnectionStatus.CONNECTED)}
        onClear={onClear}
      />,
    )

    await userEvent.click(screen.getByRole('button', { name: /clear chat/i }))
    expect(confirm).toHaveBeenCalledWith(
      expect.stringContaining('for everyone in #general'),
    )
    expect(onClear).toHaveBeenCalled()
    confirm.mockRestore()
  })
})
