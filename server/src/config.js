const parseList = (value) =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)

export const config = {
  port: Number(process.env.PORT) || 3001,
  /** Comma-separated list of origins allowed to connect (CORS). */
  clientOrigins: parseList(process.env.CLIENT_ORIGIN ?? 'http://localhost:5173'),
  /** Messages kept in memory per channel. */
  historyLimit: Number(process.env.HISTORY_LIMIT) || 200,
}
