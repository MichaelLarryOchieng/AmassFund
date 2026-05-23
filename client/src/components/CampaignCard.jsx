import { useNavigate } from 'react-router-dom'
import { ethers } from 'ethers'

function CampaignCard({ campaign, index }) {
  const navigate = useNavigate()

  const daysLeft = () => {
    const deadline = new Date(campaign.deadline * 1000)
    const now = new Date()
    const diff = deadline - now
    return diff > 0 ? Math.ceil(diff / (1000 * 60 * 60 * 24)) : 0
  }

  const progress = () => {
    if (!campaign.target || campaign.target === '0') return 0
    const collected = parseFloat(ethers.formatEther(campaign.amountCollected))
    const target = parseFloat(ethers.formatEther(campaign.target))
    return Math.min((collected / target) * 100, 100)
  }

  return (
    <div
      onClick={() => navigate(`/campaign/${index}`)}
      style={{
        background: 'linear-gradient(145deg, #1a1a2e, #16213e)',
        borderRadius: '16px',
        overflow: 'hidden',
        border: '1px solid #2a2a4a',
        cursor: 'pointer',
        transition: 'transform 0.2s, border-color 0.2s, box-shadow 0.2s',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-4px)'
        e.currentTarget.style.borderColor = '#ff6b35'
        e.currentTarget.style.boxShadow = '0 8px 30px rgba(255,107,53,0.2)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.borderColor = '#2a2a4a'
        e.currentTarget.style.boxShadow = 'none'
      }}>

      <div style={{ height: '180px', overflow: 'hidden', position: 'relative' }}>
        <img
          src={campaign.image || 'https://via.placeholder.com/400x180?text=AmassFund'}
          alt={campaign.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div style={{
          position: 'absolute', top: '12px', right: '12px',
          background: daysLeft() > 0 ? 'rgba(255,107,53,0.9)' : 'rgba(150,150,150,0.9)',
          color: '#fff', padding: '4px 10px',
          borderRadius: '20px', fontSize: '12px', fontWeight: '600',
        }}>
          {daysLeft() > 0 ? `${daysLeft()}d left` : 'Ended'}
        </div>
      </div>

      <div style={{ padding: '18px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '8px', color: '#fff' }}>
          {campaign.title}
        </h3>
        <p style={{ fontSize: '13px', color: '#888', lineHeight: '1.5', marginBottom: '16px',
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {campaign.description}
        </p>

        <div style={{ background: '#2a2a4a', borderRadius: '4px', height: '6px', marginBottom: '12px' }}>
          <div style={{
            height: '100%',
            width: `${progress()}%`,
            background: 'linear-gradient(90deg, #ff6b35, #f7931e)',
            borderRadius: '4px',
          }} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div>
            <p style={{ fontSize: '13px', color: '#888' }}>Raised</p>
            <p style={{ fontSize: '15px', fontWeight: '700', color: '#ff6b35' }}>
              {parseFloat(ethers.formatEther(campaign.amountCollected || '0')).toFixed(3)} ETH
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: '13px', color: '#888' }}>Goal</p>
            <p style={{ fontSize: '15px', fontWeight: '700', color: '#fff' }}>
              {parseFloat(ethers.formatEther(campaign.target || '0')).toFixed(3)} ETH
            </p>
          </div>
        </div>

        <div style={{ marginTop: '14px', paddingTop: '14px', borderTop: '1px solid #2a2a4a' }}>
          <p style={{ fontSize: '12px', color: '#666' }}>
            by {campaign.owner?.slice(0, 6)}...{campaign.owner?.slice(-4)}
          </p>
        </div>
      </div>
    </div>
  )
}

export default CampaignCard