const TOKEN_KEY = 'vps_access_token'
const FALLBACK_TOKEN_KEYS = ['token', 'access_token', 'accessToken']

export const getToken = () => localStorage.getItem(TOKEN_KEY) || FALLBACK_TOKEN_KEYS.map((key) => localStorage.getItem(key)).find(Boolean) || ''
export const setToken = (token: string) => localStorage.setItem(TOKEN_KEY, token)
export const removeToken = () => localStorage.removeItem(TOKEN_KEY)
