import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useStateContext } from '../context'
import { useAuth } from '../context/AuthContext'
import { ethers } from 'ethers'
import axios from 'axios'

const API = 'http://localhost:5000/api'

function CampaignDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getCampaigns, donate, getDonations, address } = useStateContext()
  const { user } = useAuth()
  const [campaign, setCampaign] = useState(null)
  const [donations, setDonations] = useState([])
  const [mpesaTransactions, setMpesaTransactions] = useState([])
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(true)
  const [donating, setDonating] = useState(false)
  const [paymentMode, setPaymentMode] = useState('crypto')
  const [mpesaPhone, setMpesaPhone] = useState('')
  const [dbCampaignId, setDbCampaignId] = useState(null)
  const [mpesaResult, setMpesaResult] = useState(null)

  useEffect(() => {
    const fetchAll = async () => {
      const all = await getCampaigns()
      const c = all[parseInt(id)]
      setCampaign(c)

      const d = await getDonations(parseInt(id))
      setDonations(d)

      // Sync campaign to database for M-Pesa
      if (c) {
        try {
          const token = localStorage.getItem('amassfund_token')
          const headers = token ? { Authorization: `Bearer ${token}` } : {}

          const syncRes = await axios.post(`${API}/campaigns/sync`, {
            blockchain_index: parseInt(id),
            title: c.title,
            description: c.description,
            target: ethers.formatEther(c.target || '0'),
            deadline: Number(c.deadline),
            image: c.image,
            wallet_address: c.owner,
          }, { headers })

          setDbCampaignId(syncRes.data.campaign_id)

          // Fetch M-Pesa transactions
          const txRes = await axios.get(
            `${API}/campaigns/${syncRes.data.campaign_id}/transactions`
          )
          setMpesaTransactions(txRes.data.transactions || [])
        } catch (err) {
          console.log('Campaign sync error:', err.message)
        }
      }

      setLoading(false)
    }
    fetchAll()
  }, [id, getCampaigns, getDonations])

  const handleCryptoDonate = async () => {
    if (!address) { alert('Connect your wallet first!'); return }
    if (!amount || parseFloat(amount) <= 0) { alert('Enter a valid amount'); return }
    try {
      setDonating(true)
      await donate(parseInt(id), amount)
      alert('Donation successful! Thank you 🎉')
      setAmount('')
      const d = await getDonations(parseInt(id))
      setDonations(d)
    } catch (err) {
      alert('Donation failed. Check console.')
      console.error(err)
    } finally {
      setDonating(false)
    }
  }

  const handleMpesaDonate = async () => {
    if (!user) { alert('Please sign in to donate via M-Pesa'); return }
    if (!mpesaPhone) { alert('Enter your M-Pesa phone number'); return }
    if (!amount || parseFloat(amount) <= 0) { alert('Enter a valid amount'); return }
    if (!dbCampaignId) { alert('Campaign not synced yet, please wait'); return }

    try {
      setDonating(true)
      setMpesaResult(null)
      const token = localStorage.getItem('amassfund_token')
      const res = await axios.post(`${API}/mpesa/stk-push`, {
        phone_number: mpesaPhone,
        amount: parseFloat(amount), 
        campaign_id: dbCampaignId,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })

      setMpesaResult(res.data)

      // Refresh M-Pesa transactions
      const txRes = await axios.get(`${API}/campaigns/${dbCampaignId}/transactions`)
      setMpesaTransactions(txRes.data.transactions || [])
    } catch (err) {
      alert('M-Pesa donation failed. Check console.')
      console.error(err)
    } finally {
      setDonating(false)
    }
  }

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '100px 0' }}>
      <div style={{
        width: '48px', height: '48px',
        border: '4px solid #2a2a4a', borderTop: '4px solid #ff6b35',
        borderRadius: '50%', animation: 'spin 0.8s linear infinite',
        margin: '0 auto',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )

  if (!campaign) return (
    <div style={{ textAlign: 'center', padding: '100px 0' }}>
      <p style={{ color: '#fff', fontSize: '20px' }}>Campaign not found</p>
      <button onClick={() => navigate('/')}
        style={{ marginTop: '20px', color: '#ff6b35', background: 'none', fontSize: '15px', cursor: 'pointer', border: 'none' }}>
        ← Back to Home
      </button>
    </div>
  )

  const daysLeft = () => {
    const diff = new Date(Number(campaign.deadline) * 1000) - new Date()
    return diff > 0 ? Math.ceil(diff / (1000 * 60 * 60 * 24)) : 0
  }

  const collected = parseFloat(ethers.formatEther(campaign.amountCollected || '0'))
  const target = parseFloat(ethers.formatEther(campaign.target || '0'))
  const progress = target > 0 ? Math.min((collected / target) * 100, 100) : 0

  return (
    <div style={{ paddingTop: '40px' }}>
      <button onClick={() => navigate('/')}
        style={{ background: 'none', color: '#888', fontSize: '14px', border: 'none', cursor: 'pointer',
          marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '6px' }}
        onMouseEnter={e => e.currentTarget.style.color = '#ff6b35'}
        onMouseLeave={e => e.currentTarget.style.color = '#888'}>
        ← Back to Campaigns
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '32px', alignItems: 'start' }}>
        {/* Left */}
        <div>
          <div style={{ borderRadius: '16px', overflow: 'hidden', height: '360px', marginBottom: '28px' }}>
            <img src={campaign.image || 'https://via.placeholder.com/800x360'}
              alt={campaign.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>

          {/* Progress */}
          <div style={{
            background: '#1a1a2e', borderRadius: '16px',
            padding: '24px', border: '1px solid #2a2a4a', marginBottom: '24px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ color: '#888', fontSize: '14px' }}>Progress</span>
              <span style={{ color: '#ff6b35', fontWeight: '700' }}>{progress.toFixed(1)}%</span>
            </div>
            <div style={{ background: '#2a2a4a', borderRadius: '6px', height: '10px', marginBottom: '20px' }}>
              <div style={{
                height: '100%', width: `${progress}%`,
                background: 'linear-gradient(90deg, #ff6b35, #f7931e)', borderRadius: '6px',
              }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
              {[
                { label: 'Raised (ETH)', value: `${collected.toFixed(4)}` },
                { label: 'Goal (ETH)', value: `${target.toFixed(4)}` },
                { label: 'Days Left', value: daysLeft() },
              ].map((stat, i) => (
                <div key={i} style={{
                  background: '#0f0f1a', borderRadius: '10px', padding: '16px', textAlign: 'center',
                }}>
                  <p style={{ fontSize: '20px', fontWeight: '800', color: '#ff6b35' }}>{stat.value}</p>
                  <p style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Description */}
          <div style={{
            background: '#1a1a2e', borderRadius: '16px',
            padding: '24px', border: '1px solid #2a2a4a', marginBottom: '24px',
          }}>
            <h3 style={{ color: '#fff', fontWeight: '700', fontSize: '18px', marginBottom: '14px' }}>
              About this Campaign
            </h3>
            <p style={{ color: '#888', lineHeight: '1.8', fontSize: '15px' }}>{campaign.description}</p>
          </div>

          {/* Crypto Donors */}
          <div style={{
            background: '#1a1a2e', borderRadius: '16px',
            padding: '24px', border: '1px solid #2a2a4a', marginBottom: '24px',
          }}>
            <h3 style={{ color: '#fff', fontWeight: '700', fontSize: '18px', marginBottom: '16px' }}>
              Crypto Supporters ({donations.length})
            </h3>
            {donations.length === 0 ? (
              <p style={{ color: '#555', fontSize: '14px' }}>No crypto donations yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {donations.map((d, i) => (
                  <div key={i} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '12px 16px', background: '#0f0f1a', borderRadius: '10px',
                  }}>
                    <span style={{ color: '#888', fontSize: '13px' }}>
                      {d.donator.slice(0, 8)}...{d.donator.slice(-6)}
                    </span>
                    <span style={{ color: '#ff6b35', fontWeight: '700', fontSize: '14px' }}>
                      {parseFloat(d.donation).toFixed(4)} ETH
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* M-Pesa Transactions */}
          <div style={{
            background: '#1a1a2e', borderRadius: '16px',
            padding: '24px', border: '1px solid #2a2a4a',
          }}>
            <h3 style={{ color: '#fff', fontWeight: '700', fontSize: '18px', marginBottom: '16px' }}>
              🇰🇪 M-Pesa Supporters ({mpesaTransactions.length})
            </h3>
            {mpesaTransactions.length === 0 ? (
              <p style={{ color: '#555', fontSize: '14px' }}>No M-Pesa donations yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {mpesaTransactions.map((t, i) => (
                  <div key={i} style={{
                    padding: '12px 16px', background: '#0f0f1a', borderRadius: '10px',
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ color: '#888', fontSize: '13px' }}>
                        {t.phone_number?.slice(0, 6)}***{t.phone_number?.slice(-3)}
                      </span>
                      <span style={{ color: '#4eff82', fontWeight: '700', fontSize: '14px' }}>
                        KES {t.amount}
                      </span>
                    </div>
                    <p style={{ color: '#444', fontSize: '11px', wordBreak: 'break-all' }}>
                      Hash: {t.transaction_hash?.slice(0, 32)}...
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right — Donate Card */}
        <div style={{
          background: 'linear-gradient(145deg, #1a1a2e, #16213e)',
          borderRadius: '20px', padding: '28px',
          border: '1px solid #2a2a4a', position: 'sticky', top: '90px',
        }}>
          <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#fff', marginBottom: '6px' }}>
            {campaign.title}
          </h2>
          <p style={{ color: '#666', fontSize: '13px', marginBottom: '24px' }}>
            by {campaign.owner?.slice(0, 6)}...{campaign.owner?.slice(-4)}
          </p>

          {/* Payment Mode Toggle */}
          <div style={{
            display: 'flex', background: '#0f0f1a',
            borderRadius: '10px', padding: '4px', marginBottom: '20px',
          }}>
            {[
              { key: 'crypto', label: '⟠ Crypto' },
              { key: 'mpesa', label: '🇰🇪 M-Pesa' },
            ].map(mode => (
              <button key={mode.key} onClick={() => setPaymentMode(mode.key)} style={{
                flex: 1, padding: '10px', border: 'none', cursor: 'pointer',
                borderRadius: '8px', fontSize: '14px', fontWeight: '700',
                background: paymentMode === mode.key
                  ? 'linear-gradient(135deg, #ff6b35, #f7931e)'
                  : 'transparent',
                color: paymentMode === mode.key ? '#fff' : '#666',
                transition: 'all 0.2s',
              }}>
                {mode.label}
              </button>
            ))}
          </div>

          {/* Amount */}
          <label style={{ color: '#aaa', fontSize: '12px', fontWeight: '600',
            textTransform: 'uppercase', letterSpacing: '0.5px',
            display: 'block', marginBottom: '8px' }}>
            {paymentMode === 'crypto' ? 'Amount (ETH)' : 'Amount (KES)'}
          </label>
          <input type="number"
            placeholder={paymentMode === 'crypto' ? '0.01' : '100'}
            min="0" step={paymentMode === 'crypto' ? '0.001' : '1'}
            value={amount} onChange={e => setAmount(e.target.value)}
            style={{
              width: '100%', background: '#0f0f1a',
              border: '1px solid #2a2a4a', borderRadius: '10px',
              padding: '14px 16px', color: '#fff', fontSize: '16px', marginBottom: '8px',
            }}
            onFocus={e => e.target.style.borderColor = '#ff6b35'}
            onBlur={e => e.target.style.borderColor = '#2a2a4a'} />

          {/* Quick amounts */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            {(paymentMode === 'crypto'
              ? ['0.01', '0.05', '0.1', '0.5']
              : ['100', '500', '1000', '2000']
            ).map(v => (
              <button key={v} onClick={() => setAmount(v)} style={{
                flex: 1, background: amount === v ? 'rgba(255,107,53,0.2)' : '#0f0f1a',
                border: `1px solid ${amount === v ? '#ff6b35' : '#2a2a4a'}`,
                color: amount === v ? '#ff6b35' : '#666',
                borderRadius: '8px', padding: '8px 0', fontSize: '12px', fontWeight: '600',
                cursor: 'pointer'
              }}>{v}</button>
            ))}
          </div>

          {/* M-Pesa phone field */}
          {paymentMode === 'mpesa' && (
            <div style={{ marginBottom: '16px' }}>
              <label style={{ color: '#aaa', fontSize: '12px', fontWeight: '600',
                textTransform: 'uppercase', letterSpacing: '0.5px',
                display: 'block', marginBottom: '8px' }}>
                M-Pesa Phone Number
              </label>
              <input type="tel" placeholder="0712345678"
                value={mpesaPhone} onChange={e => setMpesaPhone(e.target.value)}
                style={{
                  width: '100%', background: '#0f0f1a',
                  border: '1px solid #2a2a4a', borderRadius: '10px',
                  padding: '14px 16px', color: '#fff', fontSize: '15px',
                }}
                onFocus={e => e.target.style.borderColor = '#ff6b35'}
                onBlur={e => e.target.style.borderColor = '#2a2a4a'} />
            </div>
          )}

          {/* M-Pesa result */}
          {mpesaResult && (
            <div style={{
              background: 'rgba(78,255,130,0.1)',
              border: '1px solid rgba(78,255,130,0.3)',
              borderRadius: '10px', padding: '14px',
              marginBottom: '16px',
            }}>
              <p style={{ color: '#4eff82', fontWeight: '700', fontSize: '13px', marginBottom: '4px' }}>
                ✅ {mpesaResult.simulated ? 'Payment Simulated' : 'STK Push Sent!'}
              </p>
              <p style={{ color: '#888', fontSize: '11px', wordBreak: 'break-all' }}>
                Hash: {mpesaResult.transactionHash?.slice(0, 40)}...
              </p>
            </div>
          )}

          <button
            onClick={paymentMode === 'crypto' ? handleCryptoDonate : handleMpesaDonate}
            disabled={donating}
            style={{
              width: '100%', border: 'none',
              background: donating ? '#444' : 'linear-gradient(135deg, #ff6b35, #f7931e)',
              color: '#fff', padding: '16px', borderRadius: '12px',
              fontSize: '16px', fontWeight: '800',
              cursor: donating ? 'not-allowed' : 'pointer',
            }}>
            {donating
              ? '⏳ Processing...'
              : paymentMode === 'crypto'
                ? '⟠ Donate with Crypto'
                : '🇰🇪 Donate with M-Pesa'}
          </button>

          <p style={{ color: '#444', fontSize: '12px', textAlign: 'center', marginTop: '14px' }}>
            {paymentMode === 'crypto'
              ? 'Secured on Ethereum Sepolia blockchain'
              : 'Processed via Safaricom Daraja API'}
          </p>
        </div>
      </div>
    </div>
  )
}

export default CampaignDetail