import { getMethod, getQuery, getRequestURL } from 'h3'
export default defineEventHandler((event) => {
  const requestInfo = {
    method: getMethod(event),
    path: getRequestURL(event).pathname,
    query: getQuery(event),
    time: new Date().toISOString(),
  }

  const serverOnlyVariable = {
    secret: 'server-only-secret',
    random: Math.random(),
  }

  debugger

  return {
    ok: true,
    message: 'Hit server-side debug route',
    requestInfo,
    serverOnlyVariable,
  }
})


