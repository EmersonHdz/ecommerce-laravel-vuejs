import { defineStore } from 'pinia'
import axiosClient from '../lib/axios'

const defaultProductsState = () => ({
  loading: false,
  data: [],
  links: [],
  from: null,
  to: null,
  page: 1,
  limit: null,
  total: null,
})

export const useProductsStore = defineStore('products', {
  state: () => ({
    products: defaultProductsState(),
  }),
  actions: {
    setProducts(loading, data = null) {
      if (data) {
        this.products = {
          ...this.products,
          data: data.data,
          links: data.meta?.links,
          page: data.meta.current_page,
          limit: data.meta.per_page,
          from: data.meta.from,
          to: data.meta.to,
          total: data.meta.total,
        }
      }
      this.products.loading = loading
    },
    async getProducts({ url = null, search = '', per_page, sort_field, sort_direction } = {}) {
      this.setProducts(true)
      const requestUrl = url || '/products'
      const params = {
        per_page: per_page ?? this.products.limit,
        search,
        sort_field,
        sort_direction,
      }

      try {
        const response = await axiosClient.get(requestUrl, {
          params,
        })
        this.setProducts(false, response.data)
      } catch (error) {
        this.setProducts(false)
        throw error
      }
    },
    getProduct(id) {
      return axiosClient.get(`/products/${id}`)
    },
    createProduct(product) {
      const form = new FormData()

      form.append('title', product.title)
      form.append('description', product.description || '')
      form.append('published', product.published ? 1 : 0)
      form.append('price', product.price)
      form.append('quantity', product.quantity)

      if (product.images && product.images.length) {
        product.images.forEach((im) => {
          if (im instanceof File) {
            form.append('images[]', im)
          }
        })
      }

      return axiosClient.post('/products', form)
    },
    updateProduct(product) {
      const id = product.id
      const form = new FormData()

      const updatedProduct = {
        ...product,
        published: product.published ? 1 : 0,
      }

      Object.entries(updatedProduct).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          form.append(key, value)
        }
      })

      form.append('_method', 'PUT')

      if (product.images && product.images.length) {
        product.images.forEach((im, index) => {
          const imageId = Number(im.id) || index
          form.append(`images[${imageId}]`, im)
        })
      }

      if (product.deleted_images) {
        product.deleted_images.forEach((imageId) => {
          form.append('deleted_images[]', Number(imageId))
        })
      }

      for (let idKey in product.image_positions) {
        const numericId = Number(idKey) || 0
        if (numericId > 0) {
          form.append(`image_positions[${numericId}]`, product.image_positions[idKey])
        }
      }

      return axiosClient.post(`/products/${id}`, form)
    },
    deleteProduct(id) {
      return axiosClient.delete(`/products/${id}`)
    },
  },
})
