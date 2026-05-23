import { useContext, createContext } from 'react'
import { createThirdwebClient, getContract, prepareContractCall, sendTransaction, readContract } from 'thirdweb'
import { sepolia } from 'thirdweb/chains'
import { useActiveAccount, useConnect } from 'thirdweb/react'
import { createWallet } from 'thirdweb/wallets'
import { ethers } from 'ethers'

const StateContext = createContext()

export const client = createThirdwebClient({
  clientId: '2cddc620912bd8f80e6095cc918d741a',
})

export const contract = getContract({
  client,
  chain: sepolia,
  address: '0x59eFd2Ac13ff70Ea3A88799360f79A7D7E0F744C',
})

export const StateContextProvider = ({ children }) => {
  const account = useActiveAccount()
  const address = account?.address
  const { connect } = useConnect()

  const connectWallet = () => {
    connect(async () => {
      const wallet = createWallet('io.metamask')
      await wallet.connect({ client })
      return wallet
    })
  }

  const publishCampaign = async (form) => {
    if (!account) throw new Error('No account connected')
    const transaction = prepareContractCall({
      contract,
      method: 'function createCampaign(address _owner, string _title, string _description, uint256 _target, uint256 _deadline, string _image) returns (uint256)',
      params: [
        address,
        form.title,
        form.description,
        ethers.parseEther(form.target),
        BigInt(Math.floor(new Date(form.deadline).getTime() / 1000)),
        form.image,
      ],
    })
    const result = await sendTransaction({ transaction, account })
    return result
  }

  const getCampaigns = async () => {
    try {
      const campaigns = await readContract({
        contract,
        method: 'function getCampaigns() view returns ((address owner, string title, string description, uint256 target, uint256 deadline, uint256 amountCollected, string image, address[] donators, uint256[] donations)[])',
        params: [],
      })
      return campaigns.map((c, i) => ({
        owner: c.owner,
        title: c.title,
        description: c.description,
        target: c.target,
        deadline: Number(c.deadline),
        amountCollected: c.amountCollected,
        image: c.image,
        pId: i,
      }))
    } catch (error) {
      console.error('Error fetching campaigns:', error)
      return []
    }
  }

  const getUserCampaigns = async () => {
    const all = await getCampaigns()
    return all.filter(c => c.owner?.toLowerCase() === address?.toLowerCase())
  }

  const donate = async (pId, amount) => {
    if (!account) throw new Error('No account connected')
    const transaction = prepareContractCall({
      contract,
      method: 'function donateToCampaign(uint256 _id) payable',
      params: [BigInt(pId)],
      value: ethers.parseEther(amount),
    })
    const result = await sendTransaction({ transaction, account })
    return result
  }

  const getDonations = async (pId) => {
    try {
      const result = await readContract({
        contract,
        method: 'function getDonators(uint256 _id) view returns (address[], uint256[])',
        params: [BigInt(pId)],
      })
      const [donators, donations] = result
      return donators.map((d, i) => ({
        donator: d,
        donation: ethers.formatEther(donations[i].toString()),
      }))
    } catch (error) {
      console.error('Error fetching donations:', error)
      return []
    }
  }

  return (
    <StateContext.Provider value={{
      address, connect: connectWallet,
      publishCampaign, getCampaigns,
      getUserCampaigns, donate, getDonations,
    }}>
      {children}
    </StateContext.Provider>
  )
}

export const useStateContext = () => useContext(StateContext)