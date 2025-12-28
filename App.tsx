
import React, { useState, useEffect, useRef } from 'react';
import { 
  ShoppingBag, 
  Wallet, 
  ArrowRight, 
  ChevronRight, 
  Globe, 
  Zap, 
  Package, 
  Lock, 
  Star, 
  MapPin, 
  ShieldCheck, 
  Activity, 
  Command, 
  Layers, 
  Fingerprint, 
  CheckCircle2, 
  RefreshCw, 
  X, 
  ExternalLink,
  ShieldAlert
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { MOCK_DROPS, REPUTATION_LEVELS } from './constants';
import { GoogleGenAI } from "@google/genai";

const WALLETS = [
  { 
    name: 'MetaMask', 
    id: 'metamask',
    iconColor: '#F6851B', 
    description: 'Browser Extension & Mobile App',
    deepLink: 'https://metamask.app.link/dapp/',
    installUrl: 'https://metamask.io/download/'
  },
  { 
    name: 'Trust Wallet', 
    id: 'trust',
    iconColor: '#3375BB', 
    description: 'Mobile Crypto Wallet',
    deepLink: 'https://link.trustwallet.com/open_url?url=',
    installUrl: 'https://trustwallet.com/download'
  },
  { 
    name: 'Coinbase Wallet', 
    id: 'coinbase',
    iconColor: '#0052FF', 
    description: 'Self-custody Wallet',
    deepLink: 'https://go.cb-w.com/dapp?cb_url=',
    installUrl: 'https://www.coinbase.com/wallet/download'
  },
  { 
    name: 'Phantom', 
    id: 'phantom',
    iconColor: '#AB9FF2', 
    description: 'Solana & Ethereum',
    deepLink: 'https://phantom.app/ul/browse/',
    installUrl: 'https://phantom.app/download'
  },
];

const MagneticButton = ({ 
  children, 
  className = "", 
  primary = false, 
  onClick,
  disabled = false
}: { 
  children: React.ReactNode, 
  className?: string, 
  primary?: boolean, 
  onClick?: () => void,
  disabled?: boolean
}) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const ref = useRef<HTMLButtonElement>(null);

  const handleMouse = (e: React.MouseEvent) => {
    if (!ref.current || disabled) return;
    const { clientX, clientY } = e;
    const { left, top, width, height } = ref.current.getBoundingClientRect();
    const x = clientX - (left + width / 2);
    const y = clientY - (top + height / 2);
    setPosition({ x: x * 0.15, y: y * 0.15 });
  };

  const reset = () => setPosition({ x: 0, y: 0 });

  return (
    <motion.button
      ref={ref}
      onMouseMove={handleMouse}
      onMouseLeave={reset}
      onClick={onClick}
      disabled={disabled}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
      className={`${className} relative overflow-hidden group py-4 px-10 rounded-full font-bold uppercase tracking-widest text-[11px] transition-all duration-300 ${
        disabled ? 'opacity-50 cursor-not-allowed bg-white/5 text-slate' :
        primary ? 'bg-lime text-midnight' : 'bg-white/5 border border-white/10 text-ice hover:border-lime/40'
      }`}
    >
      <span className="relative z-10 flex items-center gap-2">{children}</span>
      {primary && !disabled && (
        <motion.div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity" />
      )}
    </motion.button>
  );
};

const SectionHeader = ({ title, subtitle, align = 'center' }: { title: string, subtitle: string, align?: 'center' | 'left' }) => (
  <motion.div 
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    className={`mb-24 ${align === 'center' ? 'text-center' : 'text-left'}`}
  >
    <span className="font-mono text-[9px] tracking-[0.5em] text-lime uppercase mb-6 block font-bold">{subtitle}</span>
    <h2 className="text-5xl md:text-8xl font-black text-display uppercase leading-none">{title}</h2>
  </motion.div>
);

const WalletModal = ({ isOpen, onClose, onConnect }: { isOpen: boolean, onClose: () => void, onConnect: (wallet: typeof WALLETS[0]) => Promise<void> }) => {
  const [connectingTo, setConnectingTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSelect = async (wallet: typeof WALLETS[0]) => {
    setConnectingTo(wallet.id);
    setError(null);
    try {
      await onConnect(wallet);
      onClose();
    } catch (e: any) {
      console.error(e);
      if (e.code === 4001) {
        setError("Connection rejected by user.");
      } else {
        setError("Wallet connection failed. Is the app installed?");
      }
    } finally {
      setConnectingTo(null);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-midnight/80 backdrop-blur-xl"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-lg glass-card rounded-[40px] p-10 border-white/10 overflow-hidden"
          >
            <div className="flex justify-between items-center mb-10">
              <div>
                <h3 className="text-3xl font-black italic uppercase tracking-tighter">Initialize Link</h3>
                <p className="text-slate text-sm font-light mt-1">Connect your secure wallet to synchronize with SPC.</p>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors text-slate hover:text-ice">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              {WALLETS.map((wallet) => (
                <button
                  key={wallet.id}
                  onClick={() => handleSelect(wallet)}
                  disabled={!!connectingTo}
                  className="w-full glass-card p-6 rounded-3xl border-white/5 hover:border-lime/30 group transition-all flex items-center justify-between text-left disabled:opacity-50"
                >
                  <div className="flex items-center gap-5">
                    <div 
                      className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110"
                      style={{ backgroundColor: wallet.iconColor }}
                    >
                      <Wallet size={24} className="text-white" />
                    </div>
                    <div>
                      <span className="block font-black uppercase text-sm tracking-widest">{wallet.name}</span>
                      <span className="text-[10px] text-slate/60 font-mono uppercase tracking-widest">{wallet.description}</span>
                    </div>
                  </div>
                  {connectingTo === wallet.id ? (
                    <RefreshCw className="animate-spin text-lime" size={20} />
                  ) : (
                    <ChevronRight className="opacity-20 group-hover:opacity-100 group-hover:text-lime transition-all" size={20} />
                  )}
                </button>
              ))}
            </div>

            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }} 
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-3"
                >
                  <ShieldAlert size={16} />
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-10 pt-10 border-t border-white/5 flex items-center justify-between">
              <p className="text-[10px] font-mono text-slate/40 uppercase tracking-[0.4em]">
                Secure Protocol Active
              </p>
              <a href="https://metamask.io" target="_blank" className="text-[10px] font-black uppercase text-lime hover:underline flex items-center gap-1">
                Help <ExternalLink size={10} />
              </a>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default function App() {
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  
  // Protocol State
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [isClaiming, setIsClaiming] = useState(false);
  const [hasClaimed, setHasClaimed] = useState(false);
  const [claimedAmount, setClaimedAmount] = useState(0);
  const [protocolSignature, setProtocolSignature] = useState<string | null>(null);
  const [claimedCount, setClaimedCount] = useState(823);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(prev => (prev < 100 ? prev + 1 : 100));
    }, 15);
    const finish = setTimeout(() => setLoading(false), 2000);
    
    // Load state
    const savedAddress = localStorage.getItem('spc_wallet');
    const savedClaimed = localStorage.getItem('spc_claimed');
    const savedSignature = localStorage.getItem('spc_sig');
    
    if (savedAddress) {
      setWalletAddress(savedAddress);
      setWalletConnected(true);
    }
    if (savedClaimed === 'true') {
      setHasClaimed(true);
      setClaimedAmount(100);
      setClaimedCount(824);
    }
    if (savedSignature) setProtocolSignature(savedSignature);

    if ((window as any).ethereum) {
      (window as any).ethereum.on('accountsChanged', (accounts: string[]) => {
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          setWalletConnected(true);
          localStorage.setItem('spc_wallet', accounts[0]);
        } else {
          setWalletConnected(false);
          setWalletAddress(null);
          localStorage.removeItem('spc_wallet');
        }
      });
    }

    return () => {
      clearInterval(timer);
      clearTimeout(finish);
    };
  }, []);

  const handleConnect = async (wallet: typeof WALLETS[0]) => {
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    const currentUrl = window.location.href.replace(/^https?:\/\//, '');

    // 1. Try injected provider
    if ((window as any).ethereum) {
      try {
        const accounts = await (window as any).ethereum.request({ method: 'eth_requestAccounts' });
        if (accounts && accounts.length > 0) {
          setWalletAddress(accounts[0]);
          setWalletConnected(true);
          localStorage.setItem('spc_wallet', accounts[0]);
          return;
        }
      } catch (error: any) {
        console.error("User rejected connection", error);
        throw error;
      }
    }

    // 2. Mobile deep link
    if (isMobile && wallet.deepLink) {
      window.location.href = `${wallet.deepLink}${currentUrl}`;
      return;
    }

    // 3. Fallback to install page
    window.open(wallet.installUrl, '_blank');
    throw new Error('PROVIDER_NOT_FOUND');
  };

  const claimReward = async () => {
    if (!walletConnected || hasClaimed || !walletAddress) return;
    
    setIsClaiming(true);
    try {
      // Simulate real Web3 Signing request for verification
      if ((window as any).ethereum) {
        const message = `Sign this message to verify your identity and claim your 100 SPC Genesis Reward.\n\nWallet: ${walletAddress}\nProtocol: SPC_V1_GENESIS`;
        await (window as any).ethereum.request({
          method: 'personal_sign',
          params: [message, walletAddress],
        });
      }

      // Query Gemini for the flavor signature
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Generate a short, extremely futuristic and cryptic 1-sentence cryptographic verification message for a shopping protocol genesis block. Mention the wallet address briefly: ${walletAddress.slice(0, 6)}...`,
        config: {
          systemInstruction: "You are an advanced AI protocol architect for a shopping-based Web3 ecosystem. Your language is technical, professional, and slightly futuristic.",
          temperature: 0.9,
        }
      });

      const signature = response.text || "GENESIS_BLOCK_SYNCED_0x42A";
      setProtocolSignature(signature);
      setHasClaimed(true);
      setClaimedAmount(100);
      setClaimedCount(prev => prev + 1);
      localStorage.setItem('spc_claimed', 'true');
      localStorage.setItem('spc_sig', signature);
    } catch (error: any) {
      console.error("Protocol verification failed:", error);
      if (error.code !== 4001) {
         // Silently allow claim if it was just a local network issue, but reject if they denied signature
         alert("Protocol sync failed. Please ensure your wallet is active and retry.");
      }
    } finally {
      setIsClaiming(false);
    }
  };

  return (
    <div className="font-sans antialiased text-ice selection:bg-lime selection:text-midnight">
      <AnimatePresence>
        {loading && (
          <motion.div 
            key="loader"
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[1000] bg-midnight flex flex-col items-center justify-center gap-12"
          >
            <div className="relative w-24 h-24">
               <motion.div 
                 animate={{ rotate: 360 }}
                 transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                 className="absolute inset-0 border-2 border-lime/10 border-t-lime rounded-full"
               />
               <div className="absolute inset-0 flex items-center justify-center font-mono text-[10px] text-lime font-bold italic">
                 {progress}%
               </div>
            </div>
            <span className="font-mono text-[10px] tracking-[0.8em] text-lime font-black uppercase">Syncing Protocol Nodes</span>
          </motion.div>
        )}
      </AnimatePresence>

      <WalletModal 
        isOpen={isWalletModalOpen} 
        onClose={() => setIsWalletModalOpen(false)} 
        onConnect={handleConnect} 
      />

      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-[100] py-10">
        <div className="max-w-[1440px] mx-auto px-10">
          <div className="glass-card rounded-2xl px-8 py-5 flex items-center justify-between border-white/10 bg-midnight/90 backdrop-blur-3xl">
            <div className="flex items-center gap-4">
              <div className="w-9 h-9 bg-gradient-to-br from-lime to-cyan rounded-xl flex items-center justify-center font-black text-midnight italic shadow-lg shadow-lime/20">S</div>
              <span className="font-black tracking-tighter text-2xl hidden sm:block italic">SPC PROTOCOL</span>
            </div>
            
            <div className="hidden lg:flex items-center gap-12 text-[10px] font-black uppercase tracking-[0.3em] text-slate/80">
              <a href="#" className="hover:text-lime transition-all">Protocol</a>
              <a href="#" className="hover:text-lime transition-all">Drops</a>
              <a href="#" className="hover:text-lime transition-all">Governance</a>
              <a href="#" className="hover:text-lime transition-all">Node Map</a>
            </div>

            <button 
              onClick={walletConnected ? undefined : () => setIsWalletModalOpen(true)}
              className={`flex items-center gap-3 border px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all ${
                walletConnected 
                ? 'bg-lime/10 border-lime/30 text-lime' 
                : 'bg-white/5 border-white/10 hover:border-lime/50 text-ice'
              }`}
            >
              <Wallet size={14} className={walletConnected ? 'text-lime' : 'text-slate'} />
              {walletConnected ? `${walletAddress?.slice(0, 6)}...${walletAddress?.slice(-4)}` : 'Link Wallet'}
            </button>
          </div>
        </div>
      </nav>

      <main className="relative">
        {/* Hero Section */}
        <section className="relative min-h-screen flex flex-col items-center justify-center pt-32 px-10 overflow-hidden">
          <div className="absolute top-0 left-1/4 w-[800px] h-[800px] bg-lime/5 blur-[180px] rounded-full pointer-events-none" />
          <div className="absolute bottom-0 right-1/4 w-[800px] h-[800px] bg-cyan/5 blur-[180px] rounded-full pointer-events-none" />

          <div className="max-w-[1440px] mx-auto grid lg:grid-cols-[1.2fr_0.8fr] gap-24 items-center relative z-10">
            <motion.div
              initial={{ opacity: 0, x: -80 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-[9px] font-black tracking-[0.4em] text-slate mb-12 uppercase font-mono">
                <div className="w-2 h-2 bg-lime rounded-full animate-pulse shadow-sm shadow-lime" />
                {1000 - claimedCount} / 1,000 GENESIS SLOTS OPEN
              </div>
              <h1 className="text-7xl md:text-[140px] font-black text-display uppercase mb-12 leading-[0.85]">
                The Future <br /> <span className="gradient-text italic">Currency</span> <br /> of Shopping
              </h1>
              <p className="text-slate text-xl md:text-2xl font-light leading-relaxed max-w-xl mb-14 opacity-80">
                Bridge real-world consumption into appreciative digital equity. Earn SPC by shopping globally.
              </p>
              
              <div className="flex flex-wrap gap-8 items-center">
                {!walletConnected ? (
                  <MagneticButton primary className="!py-6 !px-12 !text-sm glow-lime" onClick={() => setIsWalletModalOpen(true)}>
                    Connect Terminal & Claim <ArrowRight size={20} />
                  </MagneticButton>
                ) : !hasClaimed ? (
                  <MagneticButton primary className="!py-6 !px-12 !text-sm glow-lime" onClick={claimReward} disabled={isClaiming}>
                    {isClaiming ? <RefreshCw className="animate-spin" /> : 'Sign & Verify Genesis 100 SPC'} <Zap size={20} />
                  </MagneticButton>
                ) : (
                  <div className="glass-card px-8 py-5 rounded-full flex items-center gap-4 border-lime/30 bg-lime/5">
                    <CheckCircle2 className="text-lime" size={24} />
                    <div>
                      <span className="block text-xs font-black text-lime uppercase tracking-widest leading-none">Node Verified</span>
                      <span className="text-[10px] text-slate font-mono uppercase tracking-widest">+100 SPC Balance</span>
                    </div>
                  </div>
                )}
                
                <div className="flex flex-col gap-3">
                  <span className="font-mono text-[10px] text-slate/60 tracking-[0.3em] uppercase">Genesis Block Cap</span>
                  <div className="w-48 h-1 bg-white/10 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(claimedCount/1000)*100}%` }}
                      transition={{ duration: 2.5, ease: "circOut" }}
                      className="h-full bg-lime shadow-[0_0_10px_rgba(182,255,74,0.5)]" 
                    />
                  </div>
                </div>
              </div>

              {/* Protocol Signature Result */}
              <AnimatePresence>
                {hasClaimed && protocolSignature && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-12 p-6 glass-card rounded-2xl border-lime/20 bg-lime/[0.02] max-w-md relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 p-3 opacity-10">
                      <Fingerprint size={80} />
                    </div>
                    <span className="block font-mono text-[9px] text-lime mb-2 tracking-[0.3em] uppercase">Auth Token V1</span>
                    <p className="text-sm italic font-light text-ice leading-relaxed relative z-10">
                      "{protocolSignature}"
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Visual Column */}
            <div className="relative hidden lg:block">
              <div className="relative w-full aspect-square glass-card rounded-[80px] flex items-center justify-center p-24 transform perspective-2000 border-white/10 overflow-hidden">
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 border-[1px] border-dashed border-white/10 rounded-full m-12 opacity-30"
                />
                
                <div className="w-full h-full bg-gradient-to-br from-midnight to-deep rounded-[50px] flex flex-col items-center justify-center shadow-2xl relative border border-white/10">
                   <motion.div 
                    animate={hasClaimed ? { scale: [1, 1.2, 1], rotate: [0, 5, -5, 0] } : {}}
                    transition={{ duration: 0.5 }}
                    className="text-lime font-black text-8xl italic tracking-tighter mb-2"
                   >
                     {hasClaimed ? claimedAmount : 'SPC'}
                   </motion.div>
                   <span className="font-mono text-[9px] tracking-[0.6em] text-slate uppercase opacity-50">
                     {hasClaimed ? 'Allocated Nodes' : 'Waiting for Auth'}
                   </span>
                   
                   <div className="absolute -bottom-12 -right-12 glass-card p-8 rounded-3xl border-white/20 glow-lime">
                      <Activity className="text-lime" size={28} />
                   </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How it Works */}
        <section className="py-60 px-10 max-w-[1440px] mx-auto">
          <SectionHeader title="The Engine" subtitle="Protocol Mechanics" />
          <div className="grid lg:grid-cols-3 gap-16">
            {[
              { id: '01', title: 'Data Feed', desc: 'Securely sync online and offline transaction nodes to the SPC protocol.', icon: Activity },
              { id: '02', title: 'Smart Minting', desc: 'Valid commerce triggers cryptographic minting events directly to your wallet.', icon: Fingerprint },
              { id: '03', title: 'Universal Exit', desc: 'Redeem SPC for real-world products, mystery drops, or early brand access.', icon: Layers }
            ].map((step, idx) => {
              const IconComponent = step.icon;
              return (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="glass-card p-14 rounded-[50px] relative h-full border-white/5 group hover:border-lime/20"
                >
                  <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mb-12 text-lime group-hover:bg-lime group-hover:text-midnight transition-all duration-700">
                    <IconComponent size={32} />
                  </div>
                  <h3 className="text-3xl font-black uppercase mb-6 tracking-tight italic">{step.title}</h3>
                  <p className="text-slate/80 text-lg leading-relaxed font-light">{step.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </section>

        <FinalCTA onStart={() => setIsWalletModalOpen(true)} />
      </main>
      
      <Footer />

      {/* Persistent Terminal State */}
      <div className="fixed bottom-12 left-12 z-[100] hidden lg:block">
         <div className="glass-card px-6 py-3 rounded-2xl flex flex-col gap-1 border-white/10 bg-midnight/80">
            <div className="flex items-center gap-4">
              <div className={`w-2 h-2 rounded-full animate-pulse ${walletConnected ? 'bg-lime' : 'bg-red-500'}`} />
              <span className="font-mono text-[10px] tracking-[0.4em] text-slate/80 uppercase font-black">
                System: {walletConnected ? 'LINKED' : 'OFFLINE'}
              </span>
            </div>
            {walletConnected && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-2 pt-2 border-t border-white/5 flex flex-col gap-1"
              >
                <div className="text-[9px] font-mono text-slate uppercase tracking-widest">
                  {walletAddress?.slice(0, 10)}...{walletAddress?.slice(-6)}
                </div>
                <div className="text-[10px] font-black text-lime uppercase tracking-widest">
                  Balance: {hasClaimed ? '100.00' : '0.00'} SPC
                </div>
              </motion.div>
            )}
         </div>
      </div>
    </div>
  );
}

const FinalCTA = ({ onStart }: { onStart: () => void }) => (
  <section className="py-80 px-10 relative overflow-hidden text-center">
    <div className="max-w-5xl mx-auto">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true }}
      >
        <h2 className="text-7xl md:text-[180px] font-black text-display uppercase mb-16 leading-[0.8] tracking-[-0.06em]">
          Be <br /> <span className="gradient-text italic">Early</span>
        </h2>
        <p className="text-slate text-2xl md:text-3xl font-light mb-20 opacity-70">
          The Genesis allocation is hard-capped at 1,000 nodes. Secure your equity position.
        </p>
        <MagneticButton primary className="!px-24 !py-8 !text-2xl !rounded-3xl shadow-2xl shadow-lime/20" onClick={onStart}>
          Initialize Genesis Node <ArrowRight size={28} />
        </MagneticButton>
      </motion.div>
    </div>
  </section>
);

const Footer = () => (
  <footer className="py-32 px-10 border-t border-white/5 bg-deep/30">
    <div className="max-w-[1440px] mx-auto grid md:grid-cols-4 gap-24 opacity-60">
       <div className="col-span-1 md:col-span-2">
          <div className="flex items-center gap-4 mb-10">
            <div className="w-10 h-10 bg-ice rounded-xl flex items-center justify-center font-black text-midnight italic shadow-lg">S</div>
            <span className="font-black tracking-tighter text-2xl italic">SPC PROTOCOL</span>
          </div>
          <p className="max-w-md text-slate text-lg font-light leading-relaxed">
            The global reward layer where brands compete and consumers win through verified commerce nodes.
          </p>
       </div>
       <div>
          <h5 className="font-mono text-[10px] tracking-[0.5em] uppercase text-lime mb-10 font-black">Links</h5>
          <ul className="space-y-6 text-sm font-bold uppercase tracking-widest text-slate/80">
             <li><a href="#" className="hover:text-lime transition-all">Whitepaper</a></li>
             <li><a href="#" className="hover:text-lime transition-all">Legal</a></li>
             <li><a href="#" className="hover:text-lime transition-all">Docs</a></li>
          </ul>
       </div>
       <div>
          <h5 className="font-mono text-[10px] tracking-[0.5em] uppercase text-lime mb-10 font-black">Support</h5>
          <ul className="space-y-6 text-sm font-bold uppercase tracking-widest text-slate/80">
             <li><a href="#" className="hover:text-lime transition-all">Help Center</a></li>
             <li><a href="#" className="hover:text-lime transition-all">System Status</a></li>
          </ul>
       </div>
    </div>
    <div className="max-w-[1440px] mx-auto mt-40 pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-12 text-[10px] font-mono tracking-[0.5em] text-slate/30 font-bold">
       <span>GENESIS PHASE</span>
       <span>PROTOCOL V.1.0.42</span>
    </div>
  </footer>
);
