import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStateContext } from '../context'

function CreateCampaign() {
  const navigate = useNavigate()
  const { publishCampaign, address, connect } = useStateContext()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    title: '', description: '', target: '',
    deadline: '', image: '',
  })

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async () => {
    if (!address) { alert('Please connect your wallet first!'); return }
    if (!form.title || !form.description || !form.target || !form.deadline || !form.image) {
      alert('Please fill in all fields'); return
    }
    try {
      setLoading(true)
      await publishCampaign(form)
      navigate('/')
    } catch (err) {
      alert('Failed to create campaign. Check console for details.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    width: '100%', background: '#0f0f1a',
    border: '1px solid #2a2a4a', borderRadius: '10px',
    padding: '14px 16px', color: '#fff', fontSize: '15px',
  }

  const labelStyle = {
    display: 'block', color: '#aaa', fontSize: '13px',
    fontWeight: '600', marginBottom: '8px',
    textTransform: 'uppercase', letterSpacing: '0.5px',
  }

  return (
    <div style={{ paddingTop: '40px', maxWidth: '720px', margin: '0 auto' }}>
      <div style={{ marginBottom: '40px' }}>
        <p style={{ color: '#ff6b35', fontWeight: '700', fontSize: '13px',
          letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '10px' }}>
          Launch Something Great
        </p>
        <h1 style={{ fontSize: '36px', fontWeight: '900', color: '#fff' }}>Create a Campaign</h1>
        <p style={{ color: '#666', marginTop: '10px', fontSize: '15px' }}>
          Fill in the details below to launch your fundraising campaign on the blockchain.
        </p>
      </div>

      <div style={{
        background: 'linear-gradient(145deg, #1a1a2e, #16213e)',
        borderRadius: '20px', padding: '40px', border: '1px solid #2a2a4a',
      }}>
        {!address && (
          <div style={{
            background: 'rgba(255,107,53,0.1)', border: '1px solid rgba(255,107,53,0.3)',
            borderRadius: '10px', padding: '16px 20px', marginBottom: '30px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <p style={{ color: '#ff6b35', fontSize: '14px', fontWeight: '600' }}>
              ⚠️ Connect your wallet to create a campaign
            </p>
            <button onClick={connect} style={{
              background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
              color: '#fff', padding: '8px 16px', borderRadius: '8px',
              fontWeight: '700', fontSize: '13px',
            }}>Connect</button>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div>
            <label style={labelStyle}>Campaign Title *</label>
            <input type="text" placeholder="Give your campaign a clear, catchy title"
              value={form.title} onChange={e => handleChange('title', e.target.value)}
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = '#ff6b35'}
              onBlur={e => e.target.style.borderColor = '#2a2a4a'} />
          </div>

          <div>
            <label style={labelStyle}>Description *</label>
            <textarea rows={5} placeholder="Explain what you're raising funds for..."
              value={form.description} onChange={e => handleChange('description', e.target.value)}
              style={{ ...inputStyle, resize: 'vertical', lineHeight: '1.6' }}
              onFocus={e => e.target.style.borderColor = '#ff6b35'}
              onBlur={e => e.target.style.borderColor = '#2a2a4a'} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <label style={labelStyle}>Funding Goal (ETH) *</label>
              <input type="number" placeholder="e.g. 0.5" min="0" step="0.01"
                value={form.target} onChange={e => handleChange('target', e.target.value)}
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#ff6b35'}
                onBlur={e => e.target.style.borderColor = '#2a2a4a'} />
            </div>
            <div>
              <label style={labelStyle}>Deadline *</label>
              <input type="date" value={form.deadline}
                onChange={e => handleChange('deadline', e.target.value)}
                style={{ ...inputStyle, colorScheme: 'dark' }}
                onFocus={e => e.target.style.borderColor = '#ff6b35'}
                onBlur={e => e.target.style.borderColor = '#2a2a4a'} />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Campaign Image URL *</label>
            <input type="url" placeholder="https://example.com/your-image.jpg"
              value={form.image} onChange={e => handleChange('image', e.target.value)}
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = '#ff6b35'}
              onBlur={e => e.target.style.borderColor = '#2a2a4a'} />
            {form.image && (
              <div style={{ marginTop: '12px', borderRadius: '10px', overflow: 'hidden', height: '160px' }}>
                <img src={form.image} alt="preview"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={e => e.target.style.display = 'none'} />
              </div>
            )}
          </div>
        </div>

        <button onClick={handleSubmit} disabled={loading} style={{
          width: '100%', marginTop: '32px',
          background: loading ? '#444' : 'linear-gradient(135deg, #ff6b35, #f7931e)',
          color: '#fff', padding: '16px', borderRadius: '12px',
          fontSize: '16px', fontWeight: '800',
          cursor: loading ? 'not-allowed' : 'pointer',
        }}>
          {loading ? '⏳ Creating Campaign on Blockchain...' : '🚀 Launch Campaign'}
        </button>
      </div>
    </div>
  )
}

export default CreateCampaign