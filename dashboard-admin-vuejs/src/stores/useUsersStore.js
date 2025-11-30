import { defineStore } from 'pinia'
import axiosClient from '../lib/axios'

const defaultUsersState = () => ({
  loading: false,
  data: [],
  links: [],
  from: null,
  to: null,
  page: 1,
  limit: null,
  total: null,
})

export const useUsersStore = defineStore('users', {
  state: () => ({
    users: defaultUsersState(),
  }),
  actions: {
    setUsers(loading, data = null) {
      if (data) {
        this.users = {
          ...this.users,
          data: data.data,
          links: data.meta?.links,
          page: data.meta.current_page,
          limit: data.meta.per_page,
          from: data.meta.from,
          to: data.meta.to,
          total: data.meta.total,
        }
      }
      this.users.loading = loading
    },
    async getUsers({ url = null, search = '', per_page, sort_field, sort_direction } = {}) {
      this.setUsers(true)
      const requestUrl = url || '/users'
      const params = {
        per_page: per_page ?? this.users.limit,
        search,
        sort_field,
        sort_direction,
      }

      try {
        const response = await axiosClient.get(requestUrl, { params })
        this.setUsers(false, response.data)
      } catch (error) {
        this.setUsers(false)
        throw error
      }
    },
    getUser(id) {
      return axiosClient.get(`/users/${id}`)
    },
    async createUser(user) {
      const formData = new FormData()
      formData.append('name', user.name)
      formData.append('last_name', user.last_name)
      formData.append('email', user.email)
      formData.append('password', user.password)
      formData.append('phone', user.phone)

      if (user.avatar instanceof File) {
        formData.append('avatar', user.avatar)
      }

      try {
        const response = await axiosClient.post('/users', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        })
        return response
      } catch (err) {
        throw err
      }
    },
    async updateUser(user) {
      const form = new FormData()
      Object.entries(user).forEach(([key, value]) => {
        if (value) form.append(key, value)
      })
      form.append('_method', 'PUT')

      try {
        return await axiosClient.post(`/users/${user.id}`, form, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
      } catch (error) {
        console.error('Error updating user:', error)
        throw error
      }
    },
    deleteUser(id) {
      return axiosClient.delete(`/users/${id}`)
    },
  },
})
