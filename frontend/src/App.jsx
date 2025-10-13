import React, { useState, useEffect } from 'react';
import { 
  Wallet, 
  Home, 
  Recycle, 
  Gift, 
  BarChart3, 
  MapPin,
  ChevronRight,
  CheckCircle,
  AlertCircle,
  Loader2,
  TestTube
} from 'lucide-react';
import TestPage from './TestPage';
import {
  connectWallet,
  getBalance,
  getStats,
  registerBodega,
  validateRecycling,
  addReward,
  redeemReward,
  getAllBodegas,
  getBodegaInfo,
  getUserRecyclingHistory,
  addNetworkToMetaMask,
  MATERIAL_TYPES,
  MATERIAL_NAMES,
  TOKEN_RATES,
  CONTRACT_ADDRESS,
  NETWORK_CONFIG
} from './utils/polkadot';

function App() {
  const [activeView, setActiveView] = useState('home');
  const [walletConnected, setWalletConnected] = useState(false);
  const [userAddress, setUserAddress] = useState('');
  const [userBalance, setUserBalance] = useState(0);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userAddressInput, setUserAddressInput] = useState('');
  const [selectedMaterial, setSelectedMaterial] = useState(MATERIAL_TYPES.PLASTIC_PET);
  const [weight, setWeight] = useState('');
  const [selectedReward, setSelectedReward] = useState(null);
  const [rewardQuantity, setRewardQuantity] = useState(1);

  // Datos de demo para mostrar funcionalidades
  const [bodegas, setBodegas] = useState([
    {
      address: '0x3B0eB4BD67d7243a4DBe684e9c922D9c3919AFbf',
      name: 'Bodega Test Lima',
      isActive: true,
      totalValidations: 1,
      tokensEarned: 50,
      stake: '0.1'
    }
  ]);

  const [rewards, setRewards] = useState([
    { id: 1, name: 'Descuento 10%', tokenCost: 100, availableQuantity: 49, isActive: true },
    { id: 2, name: 'Bolsa Reutilizable', tokenCost: 200, availableQuantity: 29, isActive: true },
    { id: 3, name: 'Cupón $5', tokenCost: 500, availableQuantity: 20, isActive: true },
    { id: 4, name: 'Kit Ecológico', tokenCost: 1000, availableQuantity: 10, isActive: true }
  ]);

  const [recyclingHistory, setRecyclingHistory] = useState([
    {
      id: 1,
      materialType: MATERIAL_TYPES.PLASTIC_PET,
      weightKg: 5,
      tokensAwarded: 50,
      timestamp: Date.now() - 3600000
    }
  ]);

  // Cargar datos reales al conectar wallet
  useEffect(() => {
    if (walletConnected && userAddress) {
      loadRealData();
    }
  }, [walletConnected, userAddress]);

  const loadRealData = async () => {
    try {
      setLoading(true);
      const [balance, systemStats] = await Promise.all([
        getBalance(userAddress),
        getStats()
      ]);
      
      setUserBalance(balance);
      setStats(systemStats);
    } catch (error) {
      console.error('Error cargando datos:', error);
      setError('Error cargando datos del contrato');
    } finally {
      setLoading(false);
    }
  };

  const connectWalletHandler = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Agregar red a MetaMask si es necesario
      await addNetworkToMetaMask();
      
      const wallet = await connectWallet();
      setWalletConnected(true);
      setUserAddress(wallet.address);
      
      // Cargar datos reales
      await loadRealData();
      
    } catch (error) {
      setError('Error conectando wallet: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleValidateRecycling = async () => {
    if (!userAddressInput) {
      alert('Por favor ingresa la dirección del usuario');
      return;
    }

    if (!weight || parseFloat(weight) <= 0) {
      alert('Por favor ingresa un peso válido');
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Obtener la cuenta conectada
      const wallet = await connectWallet();
      
      const weightKg = parseInt(weight);
      
      // Ejecutar transacción REAL
      const result = await validateRecycling(
        wallet.signer,
        userAddressInput,
        selectedMaterial,
        weightKg
      );
      
      alert('🎉 ¡Reciclaje validado! Hash: ' + result.txHash.slice(0, 10) + '...');
      
      // Limpiar formulario
      setWeight('');
      setUserAddressInput('');
      
      // Recargar datos
      await loadRealData();
      
    } catch (error) {
      console.error('Error:', error);
      alert('Error validando: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRedeemReward = async (reward) => {
    if (!walletConnected) {
      alert('Conecta tu wallet primero');
      return;
    }

    if (userBalance < reward.tokenCost) {
      alert('Balance insuficiente');
      return;
    }

    setIsSubmitting(true);
    
    try {
      const wallet = await connectWallet();
      
      const result = await redeemReward(
        wallet.signer,
        reward.id,
        rewardQuantity
      );
      
      alert('🎉 ¡Recompensa canjeada! Hash: ' + result.txHash.slice(0, 10) + '...');
      
      // Recargar datos
      await loadRealData();
      
    } catch (error) {
      console.error('Error:', error);
      alert('Error canjeando recompensa: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString('es-PE');
  };

  const getMaterialName = (materialType) => {
    return MATERIAL_NAMES[materialType] || 'Desconocido';
  };

  const getTokensPerKg = (materialType) => {
    return TOKEN_RATES[materialType] || 0;
  };

  const Sidebar = () => (
    <div className="w-64 bg-white shadow-lg h-full">
      <div className="p-6">
        <div className="flex items-center space-x-2 mb-8">
          <Recycle className="h-8 w-8 text-eco-green" />
          <h1 className="text-xl font-bold text-gray-800">EcoRewards</h1>
        </div>
        
        <nav className="space-y-2">
          {[
            { id: 'home', label: 'Inicio', icon: Home },
            { id: 'recycle', label: 'Reciclar', icon: Recycle },
            { id: 'rewards', label: 'Recompensas', icon: Gift },
            { id: 'bodegas', label: 'Bodegas', icon: MapPin },
            { id: 'stats', label: 'Estadísticas', icon: BarChart3 },
            { id: 'test', label: 'Test', icon: TestTube }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveView(id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                activeView === id
                  ? 'bg-eco-green text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );

  const Header = () => (
    <div className="bg-white shadow-sm border-b">
      <div className="px-6 py-4 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            {activeView === 'home' && 'Inicio'}
            {activeView === 'recycle' && 'Reciclar'}
            {activeView === 'rewards' && 'Recompensas'}
            {activeView === 'bodegas' && 'Bodegas'}
            {activeView === 'stats' && 'Estadísticas'}
            {activeView === 'test' && 'Test Page'}
          </h2>
          <p className="text-gray-600">
            {activeView === 'home' && 'Sistema de incentivos de reciclaje para Lima'}
            {activeView === 'recycle' && 'Valida tu reciclaje y gana tokens ECO'}
            {activeView === 'rewards' && 'Canjea tus tokens por recompensas'}
            {activeView === 'bodegas' && 'Bodegas registradas en el sistema'}
            {activeView === 'stats' && 'Estadísticas del sistema'}
            {activeView === 'test' && 'Interfaz transparente para probar el contrato'}
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          {walletConnected ? (
            <div className="flex items-center space-x-3">
              <div className="text-right">
                <div className="text-sm text-gray-600">{formatAddress(userAddress)}</div>
                <div className="text-lg font-semibold text-eco-green">{userBalance} ECO</div>
              </div>
              <div className="w-10 h-10 bg-eco-green rounded-full flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-white" />
              </div>
            </div>
          ) : (
            <button
              onClick={connectWalletHandler}
              disabled={loading}
              className="flex items-center space-x-2 bg-eco-green text-white px-4 py-2 rounded-lg hover:bg-eco-dark transition-colors disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Wallet className="h-5 w-5" />
              )}
              <span>Conectar Wallet</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );

  const HomeView = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Bodegas</p>
              <p className="text-2xl font-bold text-eco-green">{stats?.totalBodegas || 1}</p>
            </div>
            <MapPin className="h-8 w-8 text-eco-green" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Reciclajes</p>
              <p className="text-2xl font-bold text-eco-green">{stats?.totalRecords || 1}</p>
            </div>
            <Recycle className="h-8 w-8 text-eco-green" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Recompensas</p>
              <p className="text-2xl font-bold text-eco-green">{stats?.totalRewards || 4}</p>
            </div>
            <Gift className="h-8 w-8 text-eco-green" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Tokens Supply</p>
              <p className="text-2xl font-bold text-eco-green">{stats?.totalTokensSupply || 999750}</p>
            </div>
            <BarChart3 className="h-8 w-8 text-eco-green" />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Acciones Rápidas</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => setActiveView('recycle')}
            className="flex items-center space-x-3 p-4 border border-eco-green rounded-lg hover:bg-eco-green hover:text-white transition-colors"
          >
            <Recycle className="h-6 w-6" />
            <span>Validar Reciclaje</span>
            <ChevronRight className="h-4 w-4 ml-auto" />
          </button>
          
          <button
            onClick={() => setActiveView('rewards')}
            className="flex items-center space-x-3 p-4 border border-eco-green rounded-lg hover:bg-eco-green hover:text-white transition-colors"
          >
            <Gift className="h-6 w-6" />
            <span>Ver Recompensas</span>
            <ChevronRight className="h-4 w-4 ml-auto" />
          </button>
          
          <button
            onClick={() => setActiveView('bodegas')}
            className="flex items-center space-x-3 p-4 border border-eco-green rounded-lg hover:bg-eco-green hover:text-white transition-colors"
          >
            <MapPin className="h-6 w-6" />
            <span>Ver Bodegas</span>
            <ChevronRight className="h-4 w-4 ml-auto" />
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Actividad Reciente</h3>
        <div className="space-y-3">
          {recyclingHistory.map((record) => (
            <div key={record.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <Recycle className="h-5 w-5 text-eco-green" />
                <div>
                  <p className="font-medium">{getMaterialName(record.materialType)}</p>
                  <p className="text-sm text-gray-600">{record.weightKg}kg - {formatDate(record.timestamp)}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-eco-green">+{record.tokensAwarded} ECO</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const RecycleView = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Validar Reciclaje</h3>
        <p className="text-gray-600 mb-6">
          Esta funcionalidad está disponible solo para bodegas registradas. 
          Si eres una bodega, conecta tu wallet y podrás validar reciclajes.
        </p>
        
        {!walletConnected ? (
          <div className="text-center py-8">
            <AlertCircle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
            <p className="text-gray-600">Conecta tu wallet para continuar</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dirección del Usuario
              </label>
              <input
                type="text"
                value={userAddressInput}
                onChange={(e) => setUserAddressInput(e.target.value)}
                placeholder="0x..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-eco-green focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Material
              </label>
              <select 
                value={selectedMaterial}
                onChange={(e) => setSelectedMaterial(parseInt(e.target.value))}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-eco-green focus:border-transparent"
              >
                <option value={MATERIAL_TYPES.PLASTIC_PET}>
                  Plástico PET - {TOKEN_RATES[MATERIAL_TYPES.PLASTIC_PET]} tokens/kg
                </option>
                <option value={MATERIAL_TYPES.PAPER_CARDBOARD}>
                  Papel y Cartón - {TOKEN_RATES[MATERIAL_TYPES.PAPER_CARDBOARD]} tokens/kg
                </option>
                <option value={MATERIAL_TYPES.GLASS}>
                  Vidrio - {TOKEN_RATES[MATERIAL_TYPES.GLASS]} tokens/kg
                </option>
                <option value={MATERIAL_TYPES.ALUMINUM}>
                  Aluminio - {TOKEN_RATES[MATERIAL_TYPES.ALUMINUM]} tokens/kg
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
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-eco-green focus:border-transparent"
                placeholder="Ingresa el peso en kilogramos"
              />
            </div>
            
            <button 
              onClick={handleValidateRecycling}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 rounded-lg font-bold text-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!weight || parseFloat(weight) <= 0 || isSubmitting}
            >
              {isSubmitting ? '⏳ Procesando...' : '✅ Validar y Emitir Tokens'}
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const RewardsView = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Recompensas Disponibles</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {rewards.map((reward) => (
            <div key={reward.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-start mb-3">
                <h4 className="font-semibold">{reward.name}</h4>
                <span className="text-sm text-gray-600">{reward.availableQuantity} disponibles</span>
              </div>
              <p className="text-2xl font-bold text-eco-green mb-4">{reward.tokenCost} ECO</p>
              
              {walletConnected && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cantidad
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={reward.availableQuantity}
                    value={rewardQuantity}
                    onChange={(e) => setRewardQuantity(parseInt(e.target.value) || 1)}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-eco-green focus:border-transparent"
                  />
                </div>
              )}
              
              <button
                onClick={() => handleRedeemReward(reward)}
                disabled={!walletConnected || userBalance < reward.tokenCost * rewardQuantity || isSubmitting}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? '⏳ Procesando...' : `Canjear (${reward.tokenCost * rewardQuantity} ECO)`}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const BodegasView = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Bodegas Registradas</h3>
        <div className="space-y-4">
          {bodegas.map((bodega, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-semibold">{bodega.name}</h4>
                  <p className="text-sm text-gray-600">{formatAddress(bodega.address)}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${bodega.isActive ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <span className="text-sm">{bodega.isActive ? 'Activa' : 'Inactiva'}</span>
                  </div>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Validaciones</p>
                  <p className="font-semibold">{bodega.totalValidations}</p>
                </div>
                <div>
                  <p className="text-gray-600">Tokens Ganados</p>
                  <p className="font-semibold">{bodega.tokensEarned} ECO</p>
                </div>
                <div>
                  <p className="text-gray-600">Stake</p>
                  <p className="font-semibold">{bodega.stake} DOT</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const StatsView = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Estadísticas del Sistema</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex justify-between">
              <span>Total Bodegas:</span>
              <span className="font-semibold">{stats?.totalBodegas || 1}</span>
            </div>
            <div className="flex justify-between">
              <span>Total Reciclajes:</span>
              <span className="font-semibold">{stats?.totalRecords || 1}</span>
            </div>
            <div className="flex justify-between">
              <span>Total Recompensas:</span>
              <span className="font-semibold">{stats?.totalRewards || 4}</span>
            </div>
            <div className="flex justify-between">
              <span>Total Supply:</span>
              <span className="font-semibold">{stats?.totalTokensSupply || 999750} ECO</span>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold mb-2">Información del Contrato</h4>
              <p className="text-sm text-gray-600 mb-1">Dirección:</p>
              <p className="text-xs font-mono">{CONTRACT_ADDRESS}</p>
              <p className="text-sm text-gray-600 mt-2 mb-1">Red:</p>
              <p className="text-sm">{NETWORK_CONFIG.chainName}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderView = () => {
    switch (activeView) {
      case 'home': return <HomeView />;
      case 'recycle': return <RecycleView />;
      case 'rewards': return <RewardsView />;
      case 'bodegas': return <BodegasView />;
      case 'stats': return <StatsView />;
      case 'test': return <TestPage />;
      default: return <HomeView />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        <Sidebar />
        <div className="flex-1">
          <Header />
          <main className="p-6">
            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}
            {renderView()}
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;
