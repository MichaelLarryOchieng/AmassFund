import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const AuthContext = createContext()

const API = 'http://localhost:5000/api'

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('amassfund_token')
    if (token) {
      axios.get(`${API}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(res => {
        setUser(res.data.user)
      }).catch(() => {
        localStorage.removeItem('amassfund_token')
      }).finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const register = async (name, email, password, wallet_address) => {
    const res = await axios.post(`${API}/auth/register`, {
      name, email, password, wallet_address
    })
    localStorage.setItem('amassfund_token', res.data.token)
    setUser(res.data.user)
    return res.data
  }

  const login = async (email, password) => {
    const res = await axios.post(`${API}/auth/login`, { email, password })
    localStorage.setItem('amassfund_token', res.data.token)
    setUser(res.data.user)
    return res.data
  }

  const logout = () => {
    localStorage.removeItem('amassfund_token')
    setUser(null)
  }

  const verifyKRA = async (kra_pin) => {
    const token = localStorage.getItem('amassfund_token')
    const res = await axios.post(`${API}/gava/verify-pin`,
      { kra_pin },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    if (res.data.success) {
      setUser(prev => ({ ...prev, kra_verified: true, kra_pin }))
    }
    return res.data
  }

  const initiateMpesa = async (phone_number, amount, campaign_id) => {
    const token = localStorage.getItem('amassfund_token')
    const res = await axios.post(`${API}/mpesa/stk-push`,
      { phone_number, amount, campaign_id },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    return res.data
  }

  return (
    <AuthContext.Provider value={{
      user, loading, register, login, logout, verifyKRA, initiateMpesa
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)