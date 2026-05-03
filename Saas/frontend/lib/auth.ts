export const getAccessToken = () => {
  if (typeof window === "undefined") return null
  return localStorage.getItem("access_token")
}

export const setAccessToken = (token: string) => {
  localStorage.setItem("access_token", token)
}

export const logout = () => {
  localStorage.removeItem("access_token")
}
