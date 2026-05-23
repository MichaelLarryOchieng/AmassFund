# AmassFund — Blockchain Crowdfunding Platform

A decentralised crowdfunding platform built on the Ethereum blockchain. Campaign creators can launch fundraising campaigns governed by Solidity smart contracts, and donors can contribute using either Ether (ETH) via MetaMask or Kenyan Shillings (KES) via M-Pesa through the Safaricom Daraja API.

---

## Tech Stack

| Layer | Technology | Version |
|---|---|---|
| Smart Contract Language | Solidity | 0.8.9 |
| Smart Contract Dev Tool | Hardhat | 2.22.19 |
| Contract Deployment | thirdweb CLI + Dashboard | latest |
| Test Network | Ethereum Sepolia Testnet | — |
| Frontend Framework | React | 18.x |
| Frontend Build Tool | Vite | 5.x |
| Blockchain SDK | @thirdweb-dev/react | ^3.x |
| Blockchain SDK | @thirdweb-dev/sdk | ^3.x |
| Ethereum Library | ethers | ^5.x |
| Client-side Routing | react-router-dom | ^6.x |
| Runtime | Node.js | v18 or later |
| Package Manager | npm | v9 or later |

---

## Project Structure

```
AmassFund/
├── web3/                          # Smart contract (Hardhat project)
│   ├── contracts/
│   │   └── AmassFunding.sol       # Main crowdfunding smart contract
│   ├── hardhat.config.js
│   └── package.json
│
└── client/                        # React frontend
    ├── src/
    │   ├── components/            # Reusable UI components
    │   ├── context/               # Global state (thirdweb contract calls)
    │   ├── pages/                 # Page components
    │   ├── App.jsx
    │   └── main.jsx
    ├── .env                       # Environment variables (not committed)
    └── package.json
```

---

## Prerequisites

Before you begin, make sure you have the following installed:

- **Node.js v18+** — https://nodejs.org/
- **npm v9+** — comes with Node.js
- **MetaMask browser extension** — https://metamask.io/
- A **thirdweb account** (free) — https://thirdweb.com

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/AmassFund.git
cd AmassFund
```

---

### 2. Set up the Smart Contract (web3 folder)

```bash
cd web3
npm install
```

To compile the contract:

```bash
npx hardhat compile
```

To deploy the contract to Ethereum Sepolia testnet via thirdweb:

```bash
npx thirdweb deploy -k YOUR_THIRDWEB_SECRET_KEY
```

This will open your browser. Select **Sepolia** as the network, connect MetaMask, and click Deploy.

> **You will need Sepolia test ETH** to pay gas fees. Get free test ETH from:
> - https://cloud.google.com/application/web3/faucet/ethereum/sepolia
> - https://faucets.chain.link/sepolia

After deployment, **copy the contract address** — you will need it in the next step.

---

### 3. Set up the Frontend (client folder)

```bash
cd ../client
npm install
```

Create a `.env` file inside the `client` folder:

```env
VITE_CLIENT_ID=your_thirdweb_client_id_here
VITE_CONTRACT_ADDRESS=your_deployed_contract_address_here
```

> Get your **Client ID** from the thirdweb dashboard under Settings → API Keys.
> The **Contract Address** is the address you copied after deploying in Step 2.

Install the required dependencies (if not already installed by npm install):

```bash
npm install @thirdweb-dev/react@^3 @thirdweb-dev/sdk@^3 ethers@^5 react-router-dom
```

Start the development server:

```bash
npm run dev
```

The app will be available at **http://localhost:5173**

---

## Environment Variables

### client/.env

| Variable | Description |
|---|---|
| `VITE_CLIENT_ID` | Your thirdweb project Client ID (from thirdweb dashboard → Settings → API Keys) |
| `VITE_CONTRACT_ADDRESS` | The deployed AmassFunding contract address on Sepolia |

> **Never commit your `.env` file to GitHub.** It is listed in `.gitignore`.

---

## M-Pesa Integration (Daraja API)

The M-Pesa payment flow uses the Safaricom Daraja API in sandbox mode. To test this:

1. Create a free account at https://developer.safaricom.co.ke
2. Create an app and get your **Consumer Key** and **Consumer Secret**
3. Use the sandbox STK Push endpoint for testing

The backend service handling M-Pesa callbacks must be exposed via a public HTTPS URL during local development. A tool like **ngrok** can be used for this:

```bash
ngrok http 8000
```

---

## Smart Contract — Key Functions

| Function | Description |
|---|---|
| `createCampaign()` | Creates a new campaign with title, description, target (ETH), deadline, and image |
| `donateToCampaign(id)` | Donates ETH to a specific campaign. Funds go directly to the campaign owner |
| `getCampaigns()` | Returns all campaigns stored on-chain |
| `getDonators(id)` | Returns the donor addresses and amounts for a specific campaign |

---

## Deployed Contract

- **Network:** Ethereum Sepolia Testnet
- **Contract Address:** `[Add your contract address here]`
- **View on Etherscan:** https://sepolia.etherscan.io/address/[YOUR_CONTRACT_ADDRESS]

---

## Common Issues

**White screen on Vite startup**
Make sure your `.env` file exists in the `client` folder with valid values for `VITE_CLIENT_ID` and `VITE_CONTRACT_ADDRESS`.

**npx thirdweb deploy says deprecated**
Make sure you include the `-k` flag with your thirdweb secret key: `npx thirdweb deploy -k YOUR_SECRET_KEY`

**MetaMask not connecting**
Make sure MetaMask is set to the **Sepolia** test network. Enable test networks in MetaMask under Settings → Advanced → Show test networks.

**Sepolia ETH faucet requires existing balance**
Use the Google faucet instead: https://cloud.google.com/application/web3/faucet/ethereum/sepolia — it does not require an existing balance.

---

## License

This project was developed as a final year project for the Bachelor of Science in Software Engineering at The Co-operative University of Kenya.
