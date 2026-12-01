import { act } from '@testing-library/react'

/**
 * In-memory stand-in for a socket.io-client Socket.
 * Records client emits and lets tests play the server's part.
 */
export class FakeSocket {
  constructor() {
    this.handlers = new Map()
    this.emitted = []
    this.connected = false
    this.ackResponse = { ok: true }
  }

  on(event, handler) {
    if (!this.handlers.has(event)) this.handlers.set(event, new Set())
    this.handlers.get(event).add(handler)
    return this
  }

  removeAllListeners() {
    this.handlers.clear()
    return this
  }

  timeout() {
    return this
  }

  emit(event, payload, ack) {
    this.emitted.push({ event, payload })
    if (typeof ack === 'function') ack(null, this.ackResponse)
    return this
  }

  connect() {
    this.connected = true
    this.receive('connect')
    return this
  }

  disconnect() {
    this.connected = false
    return this
  }

  /** Simulates the server sending `event` to this client. */
  receive(event, payload) {
    this.handlers.get(event)?.forEach((handler) => handler(payload))
  }

  /** Same as `receive`, wrapped in act() for use inside tests. */
  serverEmit(event, payload) {
    act(() => this.receive(event, payload))
  }

  /** Simulates a dropped connection. */
  drop() {
    act(() => {
      this.connected = false
      this.receive('disconnect', 'transport close')
    })
  }

  emitsOf(event) {
    return this.emitted.filter((entry) => entry.event === event).map((e) => e.payload)
  }
}
