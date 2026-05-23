import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async () => {
    if (!form.email || !form.password) {
      setError('Please fill in all fields')
      return
    }
    try {
      setLoading(true)
      setError('')
      await login(form.email, form.password)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    width: '100%', background: '#0f0f1a',
    border: '1px solid #2a2a4a', borderRadius: '10px',
    padding: '14px 16px', color: '#fff', fontSize: '15px',
  }

  return (
    <div style={{
      paddingTop: '60px', maxWidth: '460px',
      margin: '0 auto', paddingBottom: '60px'
    }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <div style={{
          width: '60px', height: '60px',
          background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
          borderRadius: '16px', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          fontSize: '28px', fontWeight: '900', color: '#fff',
          margin: '0 auto 16px',
        }}>A</div>
        <h1 style={{ fontSize: '30px', fontWeight: '900', color: '#fff' }}>
          Welcome Back
        </h1>
        <p style={{ color: '#666', marginTop: '8px' }}>
          Sign in to your AmassFund account
        </p>
      </div>

      <div style={{
        background: 'linear-gradient(145deg, #1a1a2e, #16213e)',
        borderRadius: '20px', padding: '40px',
        border: '1px solid #2a2a4a',
      }}>
        {error && (
          <div style={{
            background: 'rgba(255,50,50,0.1)',
            border: '1px solid rgba(255,50,50,0.3)',
            borderRadius: '10px', padding: '12px 16px',
            marginBottom: '24px', color: '#ff6b6b', fontSize: '14px',
          }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', color: '#aaa', fontSize: '13px',
              fontWeight: '600', marginBottom: '8px', textTransform: 'uppercase' }}>
              Email Address
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = '#ff6b35'}
              onBlur={e => e.target.style.borderColor = '#2a2a4a'}
            />
          </div>

          <div>
            <label style={{ display: 'block', color: '#aaa', fontSize: '13px',
              fontWeight: '600', marginBottom: '8px', textTransform: 'uppercase' }}>
              Password
            </label>
            <input
              type="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = '#ff6b35'}
              onBlur={e => e.target.style.borderColor = '#2a2a4a'}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            />
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{
            width: '100%', marginTop: '28px',
            background: loading ? '#444' : 'linear-gradient(135deg, #ff6b35, #f7931e)',
            color: '#fff', padding: '16px', borderRadius: '12px',
            fontSize: '16px', fontWeight: '800',
            cursor: loading ? 'not-allowed' : 'pointer',
          }}>
          {loading ? '⏳ Signing in...' : '🔑 Sign In'}
        </button>

        <p style={{ textAlign: 'center', marginTop: '24px', color: '#666', fontSize: '14px' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: '#ff6b35', fontWeight: '600' }}>
            Create one
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Login