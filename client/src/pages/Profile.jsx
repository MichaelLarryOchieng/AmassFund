import { useState, useEffect } from 'react'
import { useStateContext } from '../context'
import CampaignCard from '../components/CampaignCard'

function Profile() {
  const { getUserCampaigns, address, connect } = useStateContext()
  const [campaigns, setCampaigns] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      if (!address) { setLoading(false); return }
      setLoading(true)
      const data = await getUserCampaigns()
      setCampaigns(data)
      setLoading(false)
    }
    fetch()
  }, [address])

  if (!address) return (
    <div style={{ paddingTop: '40px', textAlign: 'center' }}>
      <div style={{
        background: 'linear-gradient(145deg, #1a1a2e, #16213e)',
        borderRadius: '20px', padding: '80px 40px',
        border: '1px solid #2a2a4a', maxWidth: '500px', margin: '0 auto',
      }}>
        <p style={{ fontSize: '60px', marginBottom: '20px' }}>🔒</p>
        <h2 style={{ color: '#fff', fontSize: '24px', fontWeight: '800', marginBottom: '12px' }}>
          Wallet Not Connected
        </h2>
        <p style={{ color: '#666', marginBottom: '28px', lineHeight: '1.6' }}>
          Connect your MetaMask wallet to view your campaigns.
        </p>
        <button onClick={connect} style={{
          background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
          color: '#fff', padding: '14px 32px',
          borderRadius: '12px', fontWeight: '800', fontSize: '15px',
        }}>Connect Wallet</button>
      </div>
    </div>
  )

  return (
    <div style={{ paddingTop: '40px' }}>
      <div style={{
        background: 'linear-gradient(135deg, #1a1a2e, #16213e)',
        borderRadius: '20px', padding: '36px 40px',
        border: '1px solid #2a2a4a', marginBottom: '40px',
        display: 'flex', alignItems: 'center', gap: '24px',
      }}>
        <div style={{
          width: '72px', height: '72px',
          background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
          borderRadius: '50%', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          fontSize: '28px', fontWeight: '900', color: '#fff', flexShrink: 0,
        }}>
          {address.slice(2, 4).toUpperCase()}
        </div>
        <div>
          <p style={{ color: '#888', fontSize: '13px', marginBottom: '6px' }}>Connected Wallet</p>
          <p style={{ color: '#fff', fontWeight: '700', fontSize: '18px', wordBreak: 'break-all' }}>
            {address}
          </p>
          <div style={{ marginTop: '10px', display: 'flex', gap: '20px' }}>
            <span style={{ color: '#ff6b35', fontWeight: '700', fontSize: '15px' }}>
              {campaigns.length} Campaign{campaigns.length !== 1 ? 's' : ''}
            </span>
            <span style={{ color: '#444' }}>•</span>
            <span style={{ color: '#666', fontSize: '14px' }}>Sepolia Testnet</span>
          </div>
        </div>
      </div>

      <h2 style={{ fontSize: '24px', fontWeight: '800', color: '#fff', marginBottom: '24px' }}>
        My Campaigns
      </h2>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <div style={{
            width: '48px', height: '48px',
            border: '4px solid #2a2a4a', borderTop: '4px solid #ff6b35',
            borderRadius: '50%', animation: 'spin 0.8s linear infinite',
            margin: '0 auto',
          }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      ) : campaigns.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '60px',
          background: '#1a1a2e', borderRadius: '16px', border: '1px dashed #2a2a4a',
        }}>
          <p style={{ fontSize: '40px', marginBottom: '16px' }}>📭</p>
          <p style={{ color: '#fff', fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>
            No campaigns yet
          </p>
          <p style={{ color: '#666', fontSize: '14px' }}>Create your first campaign to start fundraising!</p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: '24px',
        }}>
          {campaigns.map((c, i) => (
            <CampaignCard key={i} campaign={c} index={c.pId} />
          ))}
        </div>
      )}
    </div>
  )
}

export default Profile