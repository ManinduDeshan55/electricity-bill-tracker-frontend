import axios from 'axios'

const API = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

export const readingsAPI = {
  getAll: () => API.get('/readings'),
  getById: (id) => API.get(`/readings/${id}`),
  getByUser: (userId) => API.get(`/readings/user/${userId}`),
  getUserSummary: (userId) => API.get(`/readings/user/${userId}/summary`),
  create: (data) => API.post('/readings', data),
  update: (id, data) => API.put(`/readings/${id}`, data),
  delete: (id) => API.delete(`/readings/${id}`),
}

export default API
