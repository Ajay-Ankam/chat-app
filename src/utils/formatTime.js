const timeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: 'numeric',
  minute: '2-digit',
})

const fullFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
})

export function formatTime(timestamp) {
  return timeFormatter.format(new Date(timestamp))
}

export function formatFullDate(timestamp) {
  return fullFormatter.format(new Date(timestamp))
}
