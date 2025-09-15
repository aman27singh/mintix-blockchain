import { useState, useCallback, useEffect } from 'react';
import { ethers } from 'ethers';
import toast from 'react-hot-toast';

export const useWeb3 = () => {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);

  // Check if MetaMask is available
  const isMetaMaskAvailable = () => {
    return typeof window !== 'undefined' && typeof window.ethereum !== 'undefined';
  };

  const connectWallet = useCallback(async () => {
    console.log('🔗 Connect wallet clicked!');
    try {
      setIsConnecting(true);
      console.log('📱 Checking if MetaMask is available...');
      
      // Check if MetaMask is installed
      if (!isMetaMaskAvailable()) {
        console.error('❌ MetaMask not found');
        toast.error('Please install MetaMask to connect your wallet');
        window.open('https://metamask.io/download/', '_blank');
        return;
      }
      
      console.log('✅ MetaMask found, requesting accounts...');

      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      });
      
      console.log('📋 Accounts received:', accounts);

      if (accounts.length === 0) {
        console.error('❌ No accounts found');
        toast.error('No accounts found. Please unlock MetaMask.');
        return;
      }

      // Create provider and signer
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      const address = await signer.getAddress();

      // Get network information
      const network = await provider.getNetwork();
      console.log('Connected to network:', network.name, network.chainId);

      // Update state
      setProvider(provider);
      setSigner(signer);
      setAccount(address);

      // Set up event listeners
      if (window.ethereum.on) {
        window.ethereum.on('accountsChanged', (accounts) => {
          if (accounts.length === 0) {
            disconnectWallet();
          } else {
            setAccount(accounts[0]);
          }
        });

        window.ethereum.on('chainChanged', (chainId) => {
          window.location.reload();
        });
      }

      toast.success('Wallet connected successfully!');
      
    } catch (error) {
      console.error('Error connecting wallet:', error);
      
      if (error.code === 4001) {
        toast.error('Connection rejected by user');
      } else if (error.code === -32002) {
        toast.error('Connection request already pending');
      } else {
        toast.error('Failed to connect wallet: ' + (error.message || 'Unknown error'));
      }
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnectWallet = useCallback(async () => {
    try {
      setAccount(null);
      setProvider(null);
      setSigner(null);
      
      toast.success('Wallet disconnected');
    } catch (error) {
      console.error('Error disconnecting wallet:', error);
      toast.error('Error disconnecting wallet');
    }
  }, []);

  const checkConnection = useCallback(async () => {
    try {
      if (!isMetaMaskAvailable()) {
        return;
      }

      const accounts = await window.ethereum.request({
        method: 'eth_accounts'
      });

      if (accounts.length > 0) {
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        const signer = provider.getSigner();
        
        setProvider(provider);
        setSigner(signer);
        setAccount(accounts[0]);
      }
    } catch (error) {
      console.error('Error checking connection:', error);
    }
  }, []);

  // Check for existing connection on mount
  useEffect(() => {
    checkConnection();
  }, [checkConnection]);

  const switchNetwork = useCallback(async (chainId) => {
    try {
      if (!isMetaMaskAvailable()) throw new Error('Provider not available');
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: ethers.utils.hexValue(chainId) }],
      });
      toast.success('Network switched');
    } catch (error) {
      console.error('Error switching network:', error);
      toast.error('Failed to switch network');
    }
  }, []);

  // Add Hardhat Local network to MetaMask and switch to it
  const addLocalNetwork = useCallback(async () => {
    try {
      if (!isMetaMaskAvailable()) throw new Error('MetaMask not available');
      const hardhatChainIdHex = '0x7A69'; // 31337
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [{
          chainId: hardhatChainIdHex,
          chainName: 'Hardhat Local',
          nativeCurrency: { name: 'Ethereum', symbol: 'ETH', decimals: 18 },
          rpcUrls: ['http://127.0.0.1:8545'],
          blockExplorerUrls: []
        }]
      });
      // Switch after adding
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: hardhatChainIdHex }]
      });
      toast.success('Added and switched to Hardhat Local (31337)');
    } catch (error) {
      if (error?.code === 4001) {
        toast.error('User rejected network add/switch');
      } else {
        console.error('Error adding local network:', error);
        toast.error('Failed to add local network');
      }
    }
  }, []);

  const getBalance = useCallback(async () => {
    try {
      if (!provider || !account) {
        return '0';
      }
      
      const balance = await provider.getBalance(account);
      return ethers.utils.formatEther(balance);
    } catch (error) {
      console.error('Error getting balance:', error);
      return '0';
    }
  }, [provider, account]);

  return {
    account,
    provider,
    signer,
    isConnecting,
    connectWallet,
    disconnectWallet,
    switchNetwork,
    getBalance,
    addLocalNetwork
  };
};
