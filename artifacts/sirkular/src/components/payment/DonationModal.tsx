import { useState, useEffect } from "react";
import { Heart, Loader2, ShieldCheck, X } from "lucide-react";
import { useCreatePayment, useGetPaymentStatus } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/session";
import { motion, AnimatePresence } from "framer-motion";

declare global {
  interface Window {
    snap: any;
  }
}

interface DonationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const AMOUNTS = [
  { value: 25000, label: "Rp 25.000" },
  { value: 50000, label: "Rp 50.000" },
  { value: 100000, label: "Rp 100.000" },
];

export function DonationModal({ isOpen, onClose, onSuccess }: DonationModalProps) {
  const sessionId = getSessionId();
  const [amount, setAmount] = useState<number>(25000);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isPolling, setIsPolling] = useState(false);

  // Load Midtrans Snap Script
  useEffect(() => {
    if (isOpen && !document.getElementById("midtrans-script")) {
      const script = document.createElement("script");
      script.id = "midtrans-script";
      script.src = "https://app.sandbox.midtrans.com/snap/snap.js";
      // We don't have client key in env necessarily, but snap.pay(token) works without it if token is valid.
      document.body.appendChild(script);
    }
  }, [isOpen]);

  const createPayment = useCreatePayment();
  const { data: paymentStatus, refetch: checkStatus } = useGetPaymentStatus(sessionId, {
    query: { enabled: isPolling, refetchInterval: isPolling ? 3000 : false }
  });

  // Watch for payment success during polling
  useEffect(() => {
    if (isPolling && paymentStatus?.isSupporter) {
      setIsPolling(false);
      onSuccess();
    }
  }, [paymentStatus, isPolling, onSuccess]);

  const handleDonate = async () => {
    try {
      const res = await createPayment.mutateAsync({
        data: {
          sessionId,
          amount,
          name: name || undefined,
          email: email || undefined
        }
      });

      if (window.snap) {
        window.snap.pay(res.snapToken, {
          onSuccess: () => setIsPolling(true),
          onPending: () => setIsPolling(true),
          onError: () => alert("Pembayaran gagal. Silakan coba lagi."),
          onClose: () => setIsPolling(true), // They might have paid and closed
        });
      }
    } catch (error) {
      console.error("Payment error:", error);
      alert("Gagal memproses pembayaran. Pastikan API Midtrans dikonfigurasi.");
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm"
            onClick={onClose}
          />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }} 
            animate={{ opacity: 1, scale: 1, y: 0 }} 
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-md bg-card rounded-2xl shadow-2xl overflow-hidden border border-border"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-primary to-secondary p-6 text-white text-center relative">
              <button 
                onClick={onClose}
                className="absolute top-4 right-4 p-1 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="w-16 h-16 mx-auto bg-white/20 rounded-full flex items-center justify-center mb-4 backdrop-blur-md">
                <Heart className="w-8 h-8 text-white fill-white" />
              </div>
              <h2 className="text-2xl font-display font-bold">Dukung Sirkular</h2>
              <p className="text-white/80 mt-2 text-sm">
                Bantu kami menjaga infrastruktur AI kesehatan tetap berjalan dan dapatkan akses tanpa batas.
              </p>
            </div>

            {/* Body */}
            {isPolling ? (
              <div className="p-8 text-center space-y-4">
                <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto" />
                <h3 className="text-lg font-semibold text-foreground">Menunggu Konfirmasi...</h3>
                <p className="text-sm text-muted-foreground">
                  Kami sedang mengecek status pembayaran Anda dengan Midtrans.
                </p>
              </div>
            ) : paymentStatus?.isSupporter ? (
              <div className="p-8 text-center space-y-4">
                <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center text-green-600 mb-4">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-foreground">Terima Kasih, Supporter!</h3>
                <p className="text-sm text-muted-foreground">
                  Akun Anda telah diupgrade. Nikmati akses pencarian tak terbatas dan fitur Private Vault.
                </p>
                <button 
                  onClick={onClose}
                  className="w-full mt-4 py-3 bg-primary text-primary-foreground font-semibold rounded-xl"
                >
                  Mulai Gunakan
                </button>
              </div>
            ) : (
              <div className="p-6 space-y-6">
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-foreground">Pilih Nominal Donasi</label>
                  <div className="grid grid-cols-3 gap-3">
                    {AMOUNTS.map((amt) => (
                      <button
                        key={amt.value}
                        onClick={() => setAmount(amt.value)}
                        className={`py-3 rounded-xl border-2 font-medium transition-all ${
                          amount === amt.value 
                            ? "border-primary bg-primary/10 text-primary" 
                            : "border-border hover:border-primary/50 text-muted-foreground"
                        }`}
                      >
                        {amt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-semibold text-foreground mb-1 block">Nama (Opsional)</label>
                    <input 
                      type="text" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Nama Anda"
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-foreground mb-1 block">Email (Opsional)</label>
                    <input 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="email@contoh.com"
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                    />
                  </div>
                </div>

                <button
                  onClick={handleDonate}
                  disabled={createPayment.isPending}
                  className="w-full py-4 rounded-xl font-bold text-white bg-gradient-to-r from-primary to-secondary shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {createPayment.isPending ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> Memproses...</>
                  ) : (
                    `Lanjutkan Pembayaran`
                  )}
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
