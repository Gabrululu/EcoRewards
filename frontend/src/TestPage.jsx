import { useState, useEffect } from 'react';
import { Wallet, CheckCircle, AlertCircle, ExternalLink } from 'lucide-react';
import { connectWallet, getBalance, getStats, validateRecycling, getAllBodegas } from './utils/polkadot';
import { MATERIAL_TYPES, TOKEN_RATES } from '../../contracts/frontend-exports/EcoRewardsContract.js';

function TestPage() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [userAddress, setUserAddress] = useState('');
  const [userBalance, setUserBalance] = useState(0);
  const [stats, setStats] = useState(null);
  const [bodegas, setBodegas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [txHash, setTxHash] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Test form data
  const [testUserAddress, setTestUserAddress] = useState('');
  const [selectedMaterial, setSelectedMaterial] = useState(MATERIAL_TYPES.PLASTIC_PET);
  const [weight, setWeight] = useState('5');

  const CONTRACT_ADDRESS = "0xC493Bc023aA52D6446aC4D92FB8704F31A4d754E";
  const EXPLORER_URL = `https://blockscout-passet-hub.parity-testnet.parity.io/address/${CONTRACT_ADDRESS}`;
  const NETWORK_NAME = "Polkadot Hub TestNet (Paseo)";

  useEffect(() => {
    loadData();
  }, [walletConnected]);

  const loadData = async () => {
    if (!walletConnected) return;
    
    try {
      setLoading(true);
      const [balance, systemStats, bodegasList] = await Promise.all([
        getBalance(userAddress),
        getStats(),
        getAllBodegas()
      ]);
      
      setUserBalance(balance);
      setStats(systemStats);
      setBodegas(bodegasList);
    } catch (error) {
      setError('Error cargando datos: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const connectWalletHandler = async () => {
    try {
      setLoading(true);
      setError('');
      
      const wallet = await connectWallet();
      setWalletConnected(true);
      setUserAddress(wallet.address);
      
      // Set test user address to current wallet for demo
      setTestUserAddress(wallet.address);
      
    } catch (error) {
      setError('Error conectando wallet: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const executeTestTransaction = async () => {
    if (!testUserAddress || !weight || parseFloat(weight) <= 0) {
      alert('Por favor completa todos los campos');
      return;
    }

    setIsSubmitting(true);
    setTxHash('');
    
    try {
      const wallet = await connectWallet();
      const weightKg = parseInt(weight);
      
      // Execute the core function: validateRecycling
      const result = await validateRecycling(
        wallet.signer,
        testUserAddress,
        selectedMaterial,
        weightKg
      );
      
      setTxHash(result.txHash);
      
      // Reload data to show updated state
      setTimeout(() => {
        loadData();
      }, 2000);
      
    } catch (error) {
      setError('Error ejecutando transacción: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const getMaterialName = (type) => {
    const names = ['PlasticPET', 'PaperCardboard', 'Glass', 'Aluminum'];
    return names[type] || 'Unknown';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            🧪 EcoRewards Test Page
          </h1>
          <p className="text-gray-600">
            Interfaz transparente para probar el contrato inteligente
          </p>
        </div>

        {/* Contract Info */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <ExternalLink className="h-5 w-5 mr-2" />
            Información del Contrato
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Dirección del Contrato:</p>
              <a 
                href={EXPLORER_URL} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline font-mono"
              >
                {formatAddress(CONTRACT_ADDRESS)}
              </a>
            </div>
            <div>
              <p className="text-sm text-gray-600">Red:</p>
              <p className="font-semibold">{NETWORK_NAME}</p>
            </div>
          </div>
        </div>

        {/* Wallet Connection */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <Wallet className="h-5 w-5 mr-2" />
            Estado de Conexión
          </h2>
          
          {!walletConnected ? (
            <div className="text-center py-8">
              <AlertCircle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">Conecta tu wallet para continuar</p>
              <button
                onClick={connectWalletHandler}
                disabled={loading}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Conectando...' : 'Conectar Wallet'}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center">
                <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                <span className="text-green-600 font-semibold">Wallet Conectado</span>
              </div>
              <div>
                <p className="text-sm text-gray-600">Dirección:</p>
                <p className="font-mono">{formatAddress(userAddress)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Balance ECO:</p>
                <p className="font-semibold text-green-600">{userBalance} tokens</p>
              </div>
            </div>
          )}
        </div>

        {/* Test Interface */}
        {walletConnected && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">
              🚀 Función Principal: Validar Reciclaje
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dirección del Usuario
                </label>
                <input
                  type="text"
                  value={testUserAddress}
                  onChange={(e) => setTestUserAddress(e.target.value)}
                  placeholder="0x..."
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo de Material
                </label>
                <select 
                  value={selectedMaterial}
                  onChange={(e) => setSelectedMaterial(parseInt(e.target.value))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value={MATERIAL_TYPES.PLASTIC_PET}>
                    PlasticPET - {TOKEN_RATES[MATERIAL_TYPES.PLASTIC_PET]} tokens/kg
                  </option>
                  <option value={MATERIAL_TYPES.PAPER_CARDBOARD}>
                    PaperCardboard - {TOKEN_RATES[MATERIAL_TYPES.PAPER_CARDBOARD]} tokens/kg
                  </option>
                  <option value={MATERIAL_TYPES.GLASS}>
                    Glass - {TOKEN_RATES[MATERIAL_TYPES.GLASS]} tokens/kg
                  </option>
                  <option value={MATERIAL_TYPES.ALUMINUM}>
                    Aluminum - {TOKEN_RATES[MATERIAL_TYPES.ALUMINUM]} tokens/kg
                  </option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Peso (kg)
                </label>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Ingresa el peso en kilogramos"
                />
              </div>
              
              <button 
                onClick={executeTestTransaction}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 rounded-lg font-bold text-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!testUserAddress || !weight || parseFloat(weight) <= 0 || isSubmitting}
              >
                {isSubmitting ? '⏳ Ejecutando Transacción...' : '✅ Validar Reciclaje y Emitir Tokens'}
              </button>
            </div>
          </div>
        )}

        {/* Transaction Result */}
        {txHash && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4 text-green-600">
              ✅ Transacción Exitosa
            </h2>
            <div>
              <p className="text-sm text-gray-600 mb-2">Hash de Transacción:</p>
              <a 
                href={`https://blockscout-passet-hub.parity-testnet.parity.io/tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline font-mono break-all"
              >
                {txHash}
              </a>
            </div>
          </div>
        )}

        {/* Read Display - System Stats */}
        {stats && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">
              📊 Estado del Sistema (On-Chain)
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{stats.totalBodegas}</p>
                <p className="text-sm text-gray-600">Bodegas</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">{stats.totalRecords}</p>
                <p className="text-sm text-gray-600">Registros</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-purple-600">{stats.totalRewards}</p>
                <p className="text-sm text-gray-600">Recompensas</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-orange-600">{stats.totalTokensSupply}</p>
                <p className="text-sm text-gray-600">Tokens Supply</p>
              </div>
            </div>
          </div>
        )}

        {/* Bodegas List */}
        {bodegas.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">
              🏪 Bodegas Registradas
            </h2>
            <div className="space-y-3">
              {bodegas.map((bodega, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold">{bodega.name}</h3>
                      <p className="text-sm text-gray-600 font-mono">{formatAddress(bodega.address)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Validaciones: {bodega.totalValidations}</p>
                      <p className="text-sm text-gray-600">Tokens: {bodega.tokensEarned}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default TestPage;
