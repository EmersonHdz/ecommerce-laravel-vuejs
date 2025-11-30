import { defineStore } from 'pinia'
import axiosClient from '../lib/axios'

const defaultOrdersState = () => ({
  loading: false,
  data: [],
  links: [],
  from: null,
  to: null,
  page: 1,
  limit: null,
  total: null,
  search: '',
  sort_field: 'updated_at',
  sort_direction: 'desc',
})

export const useOrdersStore = defineStore('orders', {
  state: () => ({
    orders: defaultOrdersState(),
  }),
  actions: {
    setOrders(loading, data = null) {
      if (data) {
        this.orders = {
          ...this.orders,
          data: data.data,
          links: data.meta?.links,
          page: data.meta.current_page,
          limit: data.meta.per_page,
          from: data.meta.from,
          to: data.meta.to,
          total: data.meta.total,
        }
      }
      this.orders.loading = loading
    },
    async getOrders({ url = null, search = null, per_page = null, sort_field = null, sort_direction = null } = {}) {
      this.setOrders(true)

      const requestUrl = url || '/orders'
      const params = {
        per_page: per_page || this.orders.limit || 10,
        search: search !== null ? search : this.orders.search || '',
        sort_field: sort_field || this.orders.sort_field || 'updated_at',
        sort_direction: sort_direction || this.orders.sort_direction || 'desc',
      }

      try {
        const response = await axiosClient.get(requestUrl, { params })
        this.orders.limit = params.per_page
        this.orders.search = params.search
        this.orders.sort_field = params.sort_field
        this.orders.sort_direction = params.sort_direction
        this.setOrders(false, response.data)
      } catch (error) {
        this.setOrders(false)
        throw error
      }
    },
    getOrder(id) {
      return axiosClient.get(`/orders/${id}`)
    },
    deleteOrder(id) {
      return axiosClient.delete(`/orders/${id}`)
    },
  },
})
