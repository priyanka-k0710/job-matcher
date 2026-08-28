import axios from 'axios'

const api = axios.create({
     baseURL: '/api',
     headers: { 'Content-Type': 'application/json' }
})

export const matchResume = async (resumeText, jobDescription) => {
     const { data } = await api.post('/match', { resumeText, jobDescription })
     return data
}

export default api