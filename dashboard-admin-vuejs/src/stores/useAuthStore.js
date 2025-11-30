import { defineStore } from 'pinia'
import axiosClient from '../lib/axios'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    resetPassword: {
      loading: false,
      successMessage: '',
      errorMessage: '',
    },
    user: {
      token: localStorage.getItem('TOKEN'),
      data: {},
    },
  }),
  getters: {
    isAuthenticated: (state) => !!state.user.token,
  },
  actions: {
    setUser(user) {
      this.user.data = user || {}
    },
    setToken(token) {
      this.user.token = token
      if (token) {
        localStorage.setItem('TOKEN', token)
      } else {
        localStorage.removeItem('TOKEN')
      }
    },
    async requestPasswordReset(email) {
      this.resetPassword.errorMessage = ''
      this.resetPassword.successMessage = ''
      this.resetPassword.loading = true

      try {
        const response = await axiosClient.post('/forgot-password', { email })
        this.resetPassword.successMessage = response.data.message
      } catch (error) {
        this.resetPassword.errorMessage = error.response?.data?.error || 'Something went wrong.'
      } finally {
        this.resetPassword.loading = false
      }
    },
    clearError() {
      this.resetPassword.errorMessage = ''
    },
    clearSuccess() {
      this.resetPassword.successMessage = ''
    },
    async getCurrentUser(data) {
      const response = await axiosClient.get('/user', data)
      this.setUser(response.data)
      return response.data
    },
    async login(data) {
      const response = await axiosClient.post('/login', data)
      const responseData = response.data

      this.setUser(responseData.user)
      this.setToken(responseData.token)

      return responseData
    },
    async logout() {
      const response = await axiosClient.post('/logout')
      this.setToken(null)
      this.setUser({})
      return response
    },
  },
})
