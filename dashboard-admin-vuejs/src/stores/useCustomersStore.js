import { defineStore } from 'pinia'
import axiosClient from '../lib/axios'

const defaultCustomersState = () => ({
  loading: false,
  data: [],
  links: [],
  from: null,
  to: null,
  page: 1,
  limit: null,
  total: null,
})

export const useCustomersStore = defineStore('customers', {
  state: () => ({
    customers: defaultCustomersState(),
  }),
  actions: {
    setCustomers(loading, data = null) {
      if (data) {
        this.customers = {
          ...this.customers,
          data: data.data,
          links: data.meta?.links,
          page: data.meta.current_page,
          limit: data.meta.per_page,
          from: data.meta.from,
          to: data.meta.to,
          total: data.meta.total,
        }
      }
      this.customers.loading = loading
    },
    async getCustomers({ url = null, search = '', per_page, sort_field, sort_direction } = {}) {
      this.setCustomers(true)
      const requestUrl = url || '/customers'
      const params = {
        per_page: per_page ?? this.customers.limit,
        search,
        sort_field,
        sort_direction,
      }

      try {
        const response = await axiosClient.get(requestUrl, { params })
        this.setCustomers(false, response.data)
      } catch (error) {
        this.setCustomers(false)
        throw error
      }
    },
    getCustomer(id) {
      return axiosClient.get(`/customers/${id}`)
    },
    createCustomer(customer) {
      return axiosClient.post('/customers', customer).catch((error) => {
        console.error('Error creating customer:', error.response?.data || error)
        throw error
      })
    },
    updateCustomer(customer) {
      return axiosClient.put(`/customers/${customer.id}`, customer)
    },
    deleteCustomer(customer) {
      return axiosClient.delete(`/customers/${customer.id}`)
    },
  },
})
