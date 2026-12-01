import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MessageInput } from './MessageInput'

// The real picker is a large third-party widget; a stub keeps tests focused on our logic.
vi.mock('emoji-picker-react', () => ({
  default: ({ onEmojiClick }) => (
    <button type="button" onClick={() => onEmojiClick({ emoji: '😀' })}>
      pick-grin
    </button>
  ),
}))

const setup = (onSend = vi.fn(() => true)) => {
  render(<MessageInput onSend={onSend} channel="general" />)
  return {
    onSend,
    input: screen.getByRole('textbox', { name: /message #general/i }),
    sendButton: screen.getByRole('button', { name: /send message/i }),
  }
}

describe('MessageInput', () => {
  it('disables send for blank input', async () => {
    const { input, sendButton } = setup()
    expect(sendButton).toBeDisabled()
    await userEvent.type(input, '   ')
    expect(sendButton).toBeDisabled()
  })

  it('sends on Enter and clears the field', async () => {
    const { input, onSend } = setup()
    await userEvent.type(input, 'Hello team{Enter}')
    expect(onSend).toHaveBeenCalledWith('Hello team')
    expect(input).toHaveValue('')
  })

  it('inserts a new line on Shift+Enter', async () => {
    const { input, onSend } = setup()
    await userEvent.type(input, 'line 1{Shift>}{Enter}{/Shift}line 2')
    expect(onSend).not.toHaveBeenCalled()
    expect(input).toHaveValue('line 1\nline 2')
  })

  it('inserts a picked emoji at the caret and closes on Escape', async () => {
    const { input } = setup()
    await userEvent.type(input, 'hi there')
    input.setSelectionRange(2, 2)

    const toggle = screen.getByRole('button', { name: /add emoji/i })
    await userEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')

    await userEvent.click(await screen.findByRole('button', { name: 'pick-grin' }))
    expect(input).toHaveValue('hi😀 there')

    await userEvent.keyboard('{Escape}')
    expect(
      screen.queryByRole('dialog', { name: /emoji picker/i }),
    ).not.toBeInTheDocument()
  })

  it('shows matching users after "@" and completes with Enter without sending', async () => {
    const { input, onSend } = setup()
    await userEvent.type(input, 'hey @ca')

    const list = screen.getByRole('listbox', { name: /mention a member/i })
    expect(list).toHaveTextContent('Carol')
    expect(screen.getAllByRole('option')).toHaveLength(1)

    await userEvent.keyboard('{Enter}')
    expect(input).toHaveValue('hey @Carol ')
    expect(onSend).not.toHaveBeenCalled()
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('navigates suggestions with the arrow keys', async () => {
    const { input } = setup()
    await userEvent.type(input, '@')
    expect(screen.getAllByRole('option')).toHaveLength(5)

    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}')
    expect(screen.getByRole('option', { name: 'Bob' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await userEvent.keyboard('{Tab}')
    expect(input).toHaveValue('@Bob ')
  })

  it('closes suggestions on Escape and keeps them closed while typing that mention', async () => {
    const { input } = setup()
    await userEvent.type(input, '@')
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()

    await userEvent.type(input, 'E')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('picks a suggestion with the mouse', async () => {
    const { input } = setup()
    await userEvent.type(input, '@E')
    await userEvent.click(screen.getByRole('option', { name: 'Elin' }))
    expect(input).toHaveValue('@Elin ')
  })

  it('keeps a dismissed mention list closed until that mention ends', async () => {
    const { input, onSend } = setup()
    // Simulate a paste: the value changes without per-key events.
    fireEvent.change(input, { target: { value: 'Ping @Carol' } })
    expect(screen.getByRole('listbox')).toBeInTheDocument()

    await userEvent.keyboard('{Escape}')
    // A late select event (as browsers fire after paste/keyup) must not reopen it.
    fireEvent.select(input)
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()

    await userEvent.keyboard('{Enter}')
    expect(onSend).toHaveBeenCalledWith('Ping @Carol')

    // A new "@" token opens the list again.
    await userEvent.type(input, 'hey @')
    expect(screen.getByRole('listbox')).toBeInTheDocument()
  })

  it('opens the member list from the @ button', async () => {
    const { input } = setup()
    await userEvent.type(input, 'hi')
    await userEvent.click(screen.getByRole('button', { name: /mention someone/i }))
    expect(input).toHaveValue('hi @')
    expect(screen.getAllByRole('option')).toHaveLength(5)
  })

  it('keeps typing but blocks sending while offline', async () => {
    const onSend = vi.fn(() => true)
    render(<MessageInput onSend={onSend} channel="general" offline />)
    const input = screen.getByRole('textbox', { name: /message #general/i })

    await userEvent.type(input, 'queued{Enter}')
    expect(onSend).not.toHaveBeenCalled()
    expect(input).toHaveValue('queued')
    expect(screen.getByRole('button', { name: /send message/i })).toBeDisabled()
  })

  it('sends when the button is clicked', async () => {
    const { input, sendButton, onSend } = setup()
    await userEvent.type(input, 'Hi')
    await userEvent.click(sendButton)
    expect(onSend).toHaveBeenCalledWith('Hi')
  })
})
