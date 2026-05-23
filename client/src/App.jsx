import { Routes, Route } from 'react-router-dom'
import { ThirdwebProvider } from 'thirdweb/react'
import { StateContextProvider } from './context'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import CreateCampaign from './pages/CreateCampaign'
import CampaignDetail from './pages/CampaignDetail'
import Profile from './pages/Profile'
import Login from './pages/Login'
import Register from './pages/Register'

function App() {
  return (
    <ThirdwebProvider>
      <StateContextProvider>
        <AuthProvider>
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Navbar />
            <main style={{ flex: 1, padding: '0 40px 40px 40px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/create-campaign" element={<CreateCampaign />} />
                <Route path="/campaign/:id" element={<CampaignDetail />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
              </Routes>
            </main>
          </div>
        </AuthProvider>
      </StateContextProvider>
    </ThirdwebProvider>
  )
}

export default App