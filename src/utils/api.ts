import type { ApiErrorCode } from '../../shared/rules'

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ApiErrorCode | 'network',
    readonly fields: Record<string, string> = {},
  ) {
    super(code)
  }
}

type Body = { json?: unknown; form?: FormData }

/** 同源调用 /api：Cookie 自动携带，错误统一转换为 ApiError */
export async function api<T>(method: string, path: string, body: Body = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  let payload: BodyInit | undefined
  if (body.json !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body.json)
  } else if (body.form) {
    payload = body.form
  }
  let res: Response
  try {
    res = await fetch(path, { method, headers, body: payload, credentials: 'same-origin' })
  } catch {
    throw new ApiError(0, 'network')
  }
  if (res.status === 204) return undefined as T
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const code = typeof data?.error === 'string' ? data.error : res.status >= 500 ? 'internal' : 'invalid'
    throw new ApiError(res.status, code, data?.fields)
  }
  return data as T
}
