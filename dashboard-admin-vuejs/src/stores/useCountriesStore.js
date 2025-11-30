import { defineStore } from 'pinia'
import axiosClient from '../lib/axios'

export const useCountriesStore = defineStore('countries', {
  state: () => ({
    countries: [],
  }),
  actions: {
    async getCountries() {
      const { data } = await axiosClient.get('countries')
      this.countries = data.data
      return data
    },
  },
})
