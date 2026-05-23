import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useActiveAccount } from 'thirdweb/react'

function Register() {
  const navigate = useNavigate()
  const { register, verifyKRA } = useAuth()
  const account = useActiveAccount()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [kraLoading, setKraLoading] = useState(false)
  const [kraResult, setKraResult] = useState(null)
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '', kra_pin: ''
  })

  const handleRegister = async () => {
    if (!form.name || !form.email || !form.password) {
      setError('Please fill in all fields'); return
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match'); return
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters'); return
    }
    try {
      setLoading(true)
      setError('')
      await register(form.name, form.email, form.password, account?.address)
      setStep(2)
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed.')
    } finally {
      setLoading(false)
    }
  }

  const handleKRAVerify = async () => {
    if (!form.kra_pin) { setError('Enter your KRA PIN'); return }
    try {
      setKraLoading(true)
      setError('')
      const result = await verifyKRA(form.kra_pin)
      setKraResult(result)
    } catch (err) {
      setError('KRA verification failed. Please try again.')
    } finally {
      setKraLoading(false)
    }
  }

  const inputStyle = {
    width: '100%', background: '#0f0f1a',
    border: '1px solid #2a2a4a', borderRadius: '10px',
    padding: '14px 16px', color: '#fff', fontSize: '15px',
  }

  const labelStyle = {
    display: 'block', color: '#aaa', fontSize: '13px',
    fontWeight: '600', marginBottom: '8px', textTransform: 'uppercase'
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
          {step === 1 ? 'Create Account' : 'Verify Identity'}
        </h1>
        <p style={{ color: '#666', marginTop: '8px' }}>
          {step === 1
            ? 'Join AmassFund and start raising funds'
            : 'Verify your KRA PIN via GavaConnect'}
        </p>
      </div>

      {/* Step indicators */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '32px' }}>
        {[1, 2].map(s => (
          <div key={s} style={{
            flex: 1, height: '4px', borderRadius: '2px',
            background: s <= step
              ? 'linear-gradient(90deg, #ff6b35, #f7931e)'
              : '#2a2a4a',
          }} />
        ))}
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

        {step === 1 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={labelStyle}>Full Name</label>
              <input type="text" placeholder="John Doe"
                value={form.name}
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#ff6b35'}
                onBlur={e => e.target.style.borderColor = '#2a2a4a'} />
            </div>
            <div>
              <label style={labelStyle}>Email Address</label>
              <input type="email" placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#ff6b35'}
                onBlur={e => e.target.style.borderColor = '#2a2a4a'} />
            </div>
            <div>
              <label style={labelStyle}>Password</label>
              <input type="password" placeholder="Min 8 characters"
                value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#ff6b35'}
                onBlur={e => e.target.style.borderColor = '#2a2a4a'} />
            </div>
            <div>
              <label style={labelStyle}>Confirm Password</label>
              <input type="password" placeholder="Repeat your password"
                value={form.confirmPassword}
                onChange={e => setForm(p => ({ ...p, confirmPassword: e.target.value }))}
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#ff6b35'}
                onBlur={e => e.target.style.borderColor = '#2a2a4a'} />
            </div>

            {account?.address && (
              <div style={{
                background: 'rgba(255,107,53,0.1)',
                border: '1px solid rgba(255,107,53,0.3)',
                borderRadius: '10px', padding: '12px 16px',
              }}>
                <p style={{ color: '#ff6b35', fontSize: '13px', fontWeight: '600' }}>
                  ✅ Wallet detected
                </p>
                <p style={{ color: '#888', fontSize: '12px', marginTop: '4px' }}>
                  {account.address.slice(0, 10)}...{account.address.slice(-8)}
                </p>
              </div>
            )}

            <button onClick={handleRegister} disabled={loading} style={{
              width: '100%', marginTop: '8px',
              background: loading ? '#444' : 'linear-gradient(135deg, #ff6b35, #f7931e)',
              color: '#fff', padding: '16px', borderRadius: '12px',
              fontSize: '16px', fontWeight: '800',
              cursor: loading ? 'not-allowed' : 'pointer',
            }}>
              {loading ? '⏳ Creating Account...' : '🚀 Create Account'}
            </button>
          </div>
        ) : (
          <div>
            <div style={{
              background: 'rgba(255,107,53,0.1)',
              border: '1px solid rgba(255,107,53,0.3)',
              borderRadius: '10px', padding: '16px',
              marginBottom: '24px',
            }}>
              <p style={{ color: '#ff6b35', fontWeight: '700', fontSize: '14px', marginBottom: '6px' }}>
                🇰🇪 KRA PIN Verification via GavaConnect
              </p>
              <p style={{ color: '#888', fontSize: '13px', lineHeight: '1.6' }}>
                AmassFund uses Kenya Revenue Authority's GavaConnect API to verify
                campaign creators are legitimate, tax-compliant entities.
              </p>
            </div>

            {kraResult ? (
              <div style={{
                background: 'rgba(50,255,100,0.1)',
                border: '1px solid rgba(50,255,100,0.3)',
                borderRadius: '10px', padding: '20px',
                marginBottom: '24px', textAlign: 'center',
              }}>
                <p style={{ fontSize: '32px', marginBottom: '8px' }}>✅</p>
                <p style={{ color: '#4eff82', fontWeight: '700', fontSize: '16px' }}>
                  KRA PIN Verified Successfully
                </p>
                <p style={{ color: '#888', fontSize: '13px', marginTop: '6px' }}>
                  Status: {kraResult.data?.complianceStatus || 'COMPLIANT'}
                </p>
                <button onClick={() => navigate('/')} style={{
                  marginTop: '20px',
                  background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
                  color: '#fff', padding: '12px 32px',
                  borderRadius: '10px', fontWeight: '700', fontSize: '15px',
                }}>
                  Go to AmassFund →
                </button>
              </div>
            ) : (
              <>
                <div>
                  <label style={labelStyle}>KRA PIN</label>
                  <input type="text" placeholder="e.g. A123456789B"
                    value={form.kra_pin}
                    onChange={e => setForm(p => ({ ...p, kra_pin: e.target.value.toUpperCase() }))}
                    style={inputStyle}
                    onFocus={e => e.target.style.borderColor = '#ff6b35'}
                    onBlur={e => e.target.style.borderColor = '#2a2a4a'} />
                </div>

                <button onClick={handleKRAVerify} disabled={kraLoading} style={{
                  width: '100%', marginTop: '20px',
                  background: kraLoading ? '#444' : 'linear-gradient(135deg, #ff6b35, #f7931e)',
                  color: '#fff', padding: '16px', borderRadius: '12px',
                  fontSize: '16px', fontWeight: '800',
                  cursor: kraLoading ? 'not-allowed' : 'pointer',
                }}>
                  {kraLoading ? '⏳ Verifying with KRA...' : '🔍 Verify KRA PIN'}
                </button>

                <button onClick={() => navigate('/')} style={{
                  width: '100%', marginTop: '12px',
                  background: 'transparent',
                  border: '1px solid #2a2a4a',
                  color: '#666', padding: '14px', borderRadius: '12px',
                  fontSize: '14px', cursor: 'pointer',
                }}>
                  Skip for now
                </button>
              </>
            )}
          </div>
        )}

        {step === 1 && (
          <p style={{ textAlign: 'center', marginTop: '24px', color: '#666', fontSize: '14px' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#ff6b35', fontWeight: '600' }}>
              Sign in
            </Link>
          </p>
        )}
      </div>
    </div>
  )
}

export default Register