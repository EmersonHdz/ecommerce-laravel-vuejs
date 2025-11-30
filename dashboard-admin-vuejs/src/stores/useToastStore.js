import { defineStore } from 'pinia'

export const useToastStore = defineStore('toast', {
  state: () => ({
    toast: {
      show: false,
      message: '',
      delay: 5000,
    },
  }),
  actions: {
    showToast(message) {
      this.toast.show = true
      this.toast.message = message
    },
    hideToast() {
      this.toast.show = false
      this.toast.message = ''
    },
  },
})
