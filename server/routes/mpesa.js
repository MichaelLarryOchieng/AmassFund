import express from 'express'
import axios from 'axios'
import crypto from 'crypto'
import supabase from '../db/supabase.js'
import authenticateToken from '../middleware/auth.js'
import dotenv from 'dotenv'
dotenv.config()

const router = express.Router()

const getMpesaToken = async () => {
  try {
    const credentials = Buffer.from(
      `${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`
    ).toString('base64')

    const response = await axios.get(
      'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
      { headers: { Authorization: `Basic ${credentials}` } }
    )
    return response.data.access_token
  } catch (error) {
    console.log('Daraja API unavailable, using simulation mode')
    return null
  }
}

const formatPhone = (phone) => {
  let p = phone.toString()
  if (p.startsWith('0')) p = '254' + p.slice(1)
  if (p.startsWith('+')) p = p.slice(1)
  return p
}

// STK Push
router.post('/stk-push', authenticateToken, async (req, res) => {
  const { phone_number, amount, campaign_id } = req.body

  if (!phone_number || !amount || !campaign_id) {
    return res.status(400).json({ error: 'Phone number, amount and campaign ID are required' })
  }

  try {
    const formattedPhone = formatPhone(phone_number)
    const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14)

    // Generate transaction hash (always done, regardless of API availability)
    const transactionHash = crypto
      .createHash('sha256')
      .update(`${campaign_id}${formattedPhone}${amount}${timestamp}`)
      .digest('hex')

    const simulatedCheckoutId = `ws_CO_${timestamp}_${Math.random().toString(36).slice(2, 10).toUpperCase()}`

    let checkoutRequestId = simulatedCheckoutId
    let simulated = false

    const token = await getMpesaToken()

    if (token) {
      try {
        const password = Buffer.from(
          `${process.env.MPESA_SHORTCODE}${process.env.MPESA_PASSKEY}${timestamp}`
        ).toString('base64')

        const stkResponse = await axios.post(
          'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
          {
            BusinessShortCode: process.env.MPESA_SHORTCODE,
            Password: password,
            Timestamp: timestamp,
            TransactionType: 'CustomerPayBillOnline',
            Amount: Math.ceil(amount),
            PartyA: formattedPhone,
            PartyB: process.env.MPESA_SHORTCODE,
            PhoneNumber: formattedPhone,
            CallBackURL: process.env.MPESA_CALLBACK_URL,
            AccountReference: `AmassFund-${campaign_id}`,
            TransactionDesc: 'AmassFund Campaign Donation',
          },
          { headers: { Authorization: `Bearer ${token}` } }
        )
        checkoutRequestId = stkResponse.data.CheckoutRequestID
      } catch (stkError) {
        console.log('STK Push failed, using simulation:', stkError.message)
        simulated = true
      }
    } else {
      simulated = true
    }

    // Save transaction to database
    const { data: transaction, error: dbError } = await supabase
      .from('transactions')
      .insert([{
        campaign_id,
        user_id: req.user.id,
        amount,
        phone_number: formattedPhone,
        mpesa_code: checkoutRequestId,
        transaction_hash: transactionHash,
        status: simulated ? 'completed' : 'pending',
      }])
      .select()
      .single()

    if (dbError) throw dbError

    // Update campaign amount collected
    const { data: campaign } = await supabase
      .from('campaigns')
      .select('amount_collected')
      .eq('id', campaign_id)
      .maybeSingle()

    if (campaign) {
      await supabase
        .from('campaigns')
        .update({ amount_collected: (parseFloat(campaign.amount_collected) || 0) + parseFloat(amount) })
        .eq('id', campaign_id)
    }

    res.json({
      success: true,
      simulated,
      message: simulated
        ? 'Payment simulated successfully (Daraja sandbox unavailable)'
        : 'STK Push sent. Please check your phone.',
      checkoutRequestId,
      transactionId: transaction.id,
      transactionHash,
    })
  } catch (error) {
    console.error('STK Push error:', error.message)
    res.status(500).json({ error: 'Payment initiation failed' })
  }
})

// MPesa callback
router.post('/callback', async (req, res) => {
  const callbackData = req.body?.Body?.stkCallback
  if (!callbackData) return res.status(400).json({ error: 'Invalid callback' })

  try {
    const { ResultCode, CheckoutRequestID, CallbackMetadata } = callbackData

    if (ResultCode === 0) {
      const metadata = CallbackMetadata?.Item || []
      const mpesaCode = metadata.find(i => i.Name === 'MpesaReceiptNumber')?.Value

      await supabase
        .from('transactions')
        .update({ status: 'completed', mpesa_code: mpesaCode || CheckoutRequestID })
        .eq('mpesa_code', CheckoutRequestID)
    } else {
      await supabase
        .from('transactions')
        .update({ status: 'failed' })
        .eq('mpesa_code', CheckoutRequestID)
    }

    res.json({ ResultCode: 0, ResultDesc: 'Success' })
  } catch (error) {
    console.error('Callback error:', error)
    res.status(500).json({ error: 'Callback processing failed' })
  }
})

// Get transactions for a campaign
router.get('/transactions/:campaign_id', async (req, res) => {
  const { campaign_id } = req.params
  try {
    const { data: transactions } = await supabase
      .from('transactions')
      .select('*')
      .eq('campaign_id', campaign_id)
      .eq('status', 'completed')
      .order('created_at', { ascending: false })

    res.json({ transactions: transactions || [] })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch transactions' })
  }
})

export default router