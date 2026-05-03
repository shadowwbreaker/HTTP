import api from "@/lib/axios"
import { useAuthStore } from "@/store/auth.store"

export const login = async (email: string, password: string) => {
  const res = await api.post("/auth/login", {
    email,
    password,
  })

  useAuthStore
    .getState()
    .setAccessToken(res.data.access_token)
}

export const logout = async () => {
  await api.post("/auth/logout")
  useAuthStore.getState().logout()
}
