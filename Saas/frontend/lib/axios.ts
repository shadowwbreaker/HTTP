function getCSRFToken() {
  if (typeof document === "undefined") return null

  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith("csrf_token="))

  return match ? match.split("=")[1] : null
}

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  const csrf = getCSRFToken()

  if (csrf) {
    config.headers["X-CSRF-Token"] = csrf
  }

  return config
})
