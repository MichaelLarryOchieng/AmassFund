import { useState, useEffect } from 'react'
import { useStateContext } from '../context'
import CampaignCard from '../components/CampaignCard'

function Home() {
  const { getCampaigns, address } = useStateContext()
  const [campaigns, setCampaigns] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    const fetch = async () => {
      setLoading(true)
      const data = await getCampaigns()
      setCampaigns(data)
      setLoading(false)
    }
    fetch()
  }, [address])

  const filtered = campaigns.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ paddingTop: '40px' }}>
      <div style={{
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
        borderRadius: '20px',
        padding: '60px 50px',
        marginBottom: '50px',
        border: '1px solid #2a2a4a',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', top: '-60px', right: '-60px',
          width: '300px', height: '300px',
          background: 'radial-gradient(circle, rgba(255,107,53,0.15) 0%, transparent 70%)',
          borderRadius: '50%',
        }} />
        <p style={{
          color: '#ff6b35', fontWeight: '700', fontSize: '14px',
          letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '16px',
        }}>Decentralized Crowdfunding</p>
        <h1 style={{
          fontSize: '48px', fontWeight: '900', lineHeight: '1.1',
          marginBottom: '20px', color: '#fff',
        }}>
          Fund Ideas That<br />
          <span style={{
            background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>Change the World</span>
        </h1>
        <p style={{ color: '#888', fontSize: '17px', maxWidth: '500px', lineHeight: '1.7', marginBottom: '36px' }}>
          AmassFund connects visionaries with supporters on the blockchain.
          Transparent, trustless, and borderless fundraising for everyone.
        </p>
        <div style={{ display: 'flex', gap: '40px' }}>
          {[
            { label: 'Campaigns', value: campaigns.length },
            { label: 'On Sepolia', value: 'Testnet' },
            { label: 'Powered by', value: 'Ethereum' },
          ].map((stat, i) => (
            <div key={i}>
              <p style={{ fontSize: '24px', fontWeight: '800', color: '#ff6b35' }}>{stat.value}</p>
              <p style={{ fontSize: '13px', color: '#666' }}>{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div style={{
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', marginBottom: '30px', flexWrap: 'wrap', gap: '16px',
      }}>
        <div>
          <h2 style={{ fontSize: '26px', fontWeight: '800', color: '#fff' }}>All Campaigns</h2>
          <p style={{ color: '#666', fontSize: '14px', marginTop: '4px' }}>
            {filtered.length} campaign{filtered.length !== 1 ? 's' : ''} found
          </p>
        </div>
        <input
          type="text"
          placeholder="Search campaigns..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            background: '#1a1a2e', border: '1px solid #2a2a4a',
            borderRadius: '10px', padding: '12px 18px',
            color: '#fff', fontSize: '14px', width: '280px',
          }}
          onFocus={e => e.target.style.borderColor = '#ff6b35'}
          onBlur={e => e.target.style.borderColor = '#2a2a4a'}
        />
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <div style={{
            width: '48px', height: '48px',
            border: '4px solid #2a2a4a', borderTop: '4px solid #ff6b35',
            borderRadius: '50%', animation: 'spin 0.8s linear infinite',
            margin: '0 auto 20px',
          }} />
          <p style={{ color: '#666' }}>Loading campaigns from blockchain...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '80px 0',
          background: '#1a1a2e', borderRadius: '16px',
          border: '1px dashed #2a2a4a',
        }}>
          <p style={{ fontSize: '48px', marginBottom: '16px' }}>🚀</p>
          <p style={{ color: '#fff', fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>
            {search ? 'No campaigns match your search' : 'No campaigns yet'}
          </p>
          <p style={{ color: '#666', fontSize: '14px' }}>
            {search ? 'Try a different keyword' : 'Be the first to create a campaign!'}
          </p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: '24px',
        }}>
          {filtered.map((campaign, i) => (
            <CampaignCard key={i} campaign={campaign} index={campaign.pId} />
          ))}
        </div>
      )}
    </div>
  )
}

export default Home