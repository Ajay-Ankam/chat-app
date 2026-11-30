import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { USERS } from './constants/users'

const sendMessage = async (text) => {
  await userEvent.type(
    screen.getByRole('textbox', { name: /message #/i }),
    `${text}{Enter}`,
  )
}

describe('App', () => {
  it('shows an empty state before any message', () => {
    render(<App />)
    expect(screen.getByText(/no messages yet/i)).toBeInTheDocument()
  })

  it('renders a sent message from one of the known users', async () => {
    render(<App />)
    await sendMessage('Hello team')

    const log = screen.getByRole('log', { name: /messages/i })
    const item = within(log).getByText('Hello team').closest('li')
    const author = USERS.find((user) => within(item).queryByText(user))
    expect(author).toBeDefined()
  })

  it('highlights mentions of known users in sent messages', async () => {
    render(<App />)
    await sendMessage('ping @Dean{Escape}')

    const log = screen.getByRole('log', { name: /messages/i })
    expect(within(log).getByText('@Dean')).toHaveAttribute('data-mention', 'Dean')
  })

  it('increments the like count on each click', async () => {
    render(<App />)
    await sendMessage('Like me')

    const likeButton = screen.getByRole('button', { name: /like message from/i })
    await userEvent.click(likeButton)
    await userEvent.click(likeButton)
    expect(likeButton).toHaveAccessibleName(/2 likes$/)
  })
})
