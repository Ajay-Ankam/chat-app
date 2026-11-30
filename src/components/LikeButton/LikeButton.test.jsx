import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { LikeButton } from './LikeButton'

function Harness() {
  const [count, setCount] = useState(0)
  return <LikeButton count={count} onLike={() => setCount((c) => c + 1)} />
}

describe('LikeButton', () => {
  it('starts at zero and counts every click', async () => {
    render(<Harness />)
    const button = screen.getByRole('button', { name: /like, 0 likes/i })
    expect(button).toHaveTextContent('0')

    await userEvent.click(button)
    expect(button).toHaveAccessibleName('Like, 1 like')

    await userEvent.click(button)
    await userEvent.click(button)
    expect(button).toHaveTextContent('3')
  })
})
