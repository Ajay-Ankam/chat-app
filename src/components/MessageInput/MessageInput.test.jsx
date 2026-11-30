import { render, screen } from '@testing-library/react'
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

  it('sends when the button is clicked', async () => {
    const { input, sendButton, onSend } = setup()
    await userEvent.type(input, 'Hi')
    await userEvent.click(sendButton)
    expect(onSend).toHaveBeenCalledWith('Hi')
  })
})
