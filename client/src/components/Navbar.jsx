import { Link, useNavigate } from 'react-router-dom'
import { useActiveAccount } from 'thirdweb/react'
import { useStateContext } from '../context'
import { useAuth } from '../context/AuthContext'

function Navbar() {
  const account = useActiveAccount()
  const address = account?.address
  const { connect } = useStateContext()
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const shortAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : null

  return (
    <nav style={{
      background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
      borderBottom: '1px solid #ff6b35',
      padding: '0 40px',
      position: 'sticky', top: 0, zIndex: 100,
    }}>
      <div style={{
        maxWidth: '1200px', margin: '0 auto',
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', height: '70px',
      }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '38px', height: '38px',
            background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
            borderRadius: '10px', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            fontSize: '18px', fontWeight: '900', color: '#fff',
          }}>A</div>
          <span style={{
            fontSize: '22px', fontWeight: '800',
            background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>AmassFund</span>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <Link to="/" style={{ color: '#ccc', fontWeight: '500', fontSize: '15px' }}
            onMouseEnter={e => e.target.style.color = '#ff6b35'}
            onMouseLeave={e => e.target.style.color = '#ccc'}>
            Explore
          </Link>
          <Link to="/profile" style={{ color: '#ccc', fontWeight: '500', fontSize: '15px' }}
            onMouseEnter={e => e.target.style.color = '#ff6b35'}
            onMouseLeave={e => e.target.style.color = '#ccc'}>
            My Campaigns
          </Link>
          <button onClick={() => navigate('/create-campaign')} style={{
            background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
            color: '#fff', padding: '9px 20px',
            borderRadius: '8px', fontWeight: '700', fontSize: '14px',
          }}>
            + New Campaign
          </button>

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ color: '#ff6b35', fontWeight: '600', fontSize: '14px' }}>
                👋 {user.name.split(' ')[0]}
              </span>
              <button onClick={logout} style={{
                background: 'transparent', border: '1px solid #2a2a4a',
                color: '#666', padding: '8px 14px',
                borderRadius: '8px', fontSize: '13px',
              }}>
                Logout
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '10px' }}>
              <Link to="/login" style={{
                border: '1px solid #ff6b35', color: '#ff6b35',
                padding: '9px 16px', borderRadius: '8px',
                fontWeight: '600', fontSize: '14px',
              }}>
                Sign In
              </Link>
              <Link to="/register" style={{
                background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
                color: '#fff', padding: '9px 16px',
                borderRadius: '8px', fontWeight: '600', fontSize: '14px',
              }}>
                Register
              </Link>
            </div>
          )}

          {address ? (
            <div style={{
              border: '1px solid #2a2a4a', color: '#666',
              padding: '9px 16px', borderRadius: '8px', fontSize: '13px',
            }}>
              {shortAddress}
            </div>
          ) : (
            <button onClick={connect} style={{
              background: 'transparent', border: '1px solid #ff6b35',
              color: '#ff6b35', padding: '9px 16px',
              borderRadius: '8px', fontWeight: '600', fontSize: '14px',
            }}>
              Connect Wallet
            </button>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar