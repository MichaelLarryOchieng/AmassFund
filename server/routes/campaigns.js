import express from 'express'
import supabase from '../db/supabase.js'
import authenticateToken from '../middleware/auth.js'
import dotenv from 'dotenv'
dotenv.config()

const router = express.Router()

// Sync a blockchain campaign to database
router.post('/sync', async (req, res) => {
  const { blockchain_index, title, description, target, deadline, image, wallet_address } = req.body

  if (!blockchain_index && blockchain_index !== 0) {
    return res.status(400).json({ error: 'blockchain_index is required' })
  }

  try {
    // Check if already synced
    const { data: existing } = await supabase
      .from('campaigns')
      .select('id')
      .eq('blockchain_address', blockchain_index.toString())
      .maybeSingle()

    if (existing) {
      return res.json({ campaign_id: existing.id, already_exists: true })
    }

    // Save to database
    const { data: campaign, error } = await supabase
      .from('campaigns')
      .insert([{
        title,
        description,
        target: parseFloat(target) || 0,
        deadline: new Date(deadline * 1000).toISOString(),
        image,
        wallet_address,
        blockchain_address: blockchain_index.toString(),
        amount_collected: 0,
      }])
      .select()
      .single()

    if (error) throw error

    res.json({ campaign_id: campaign.id, already_exists: false })
  } catch (error) {
    console.error('Sync error:', error)
    res.status(500).json({ error: 'Failed to sync campaign' })
  }
})

// Get campaign DB id by blockchain index
router.get('/by-index/:index', async (req, res) => {
  try {
    const { data: campaign } = await supabase
      .from('campaigns')
      .select('id, amount_collected')
      .eq('blockchain_address', req.params.index)
      .maybeSingle()

    if (!campaign) return res.status(404).json({ error: 'Campaign not found in database' })
    res.json({ campaign })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch campaign' })
  }
})

// Get M-Pesa transactions for a campaign
router.get('/:campaign_id/transactions', async (req, res) => {
  try {
    const { data: transactions } = await supabase
      .from('transactions')
      .select('id, amount, phone_number, transaction_hash, status, created_at')
      .eq('campaign_id', req.params.campaign_id)
      .eq('status', 'completed')
      .order('created_at', { ascending: false })

    res.json({ transactions: transactions || [] })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch transactions' })
  }
})

export default router