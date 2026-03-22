import { Link } from "wouter";
import { ArrowRight, CheckCircle2, XCircle, Search, Shield, FileText, Database, Activity } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { getSessionId } from "@/lib/session";
import { useGetSession } from "@workspace/api-client-react";

export default function Home() {
  const sessionId = getSessionId();
  const { data: session } = useGetSession(sessionId);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-abstract.png`}
            alt="Medical Abstract Background" 
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/80 to-background" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary font-medium text-sm mb-6 border border-primary/20 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            AI Assistant untuk Ekosistem Rumah Sakit
          </div>
          
          <h1 className="text-5xl md:text-7xl font-display font-extrabold tracking-tight text-foreground max-w-4xl mx-auto leading-tight mb-6">
            Keputusan Cepat.<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
              Regulasi Tepat.
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Sirkular memberdayakan profesional kesehatan dengan jawaban instan berbasis data terkurasi untuk efisiensi manajerial dan kepatuhan regulasi.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              href="/chat"
              className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-white bg-gradient-to-r from-primary to-secondary shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2 text-lg"
            >
              Mulai Chat Sekarang <ArrowRight className="w-5 h-5" />
            </Link>
            {!session?.isSupporter && (
              <a 
                href="#pricing"
                className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-foreground bg-white border-2 border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-lg"
              >
                Jadi Supporter
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-display font-bold text-foreground">Kenapa Memilih Sirkular?</h2>
            <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">Dirancang khusus untuk memecahkan kompleksitas birokrasi dan regulasi di fasilitas kesehatan Indonesia.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Search className="w-8 h-8 text-primary" />}
              title="Pencarian Kontekstual"
              desc="Filter jawaban spesifik untuk Rumah Sakit, Klinik, atau Puskesmas agar sesuai dengan regulasi faskes Anda."
            />
            <FeatureCard 
              icon={<Database className="w-8 h-8 text-secondary" />}
              title="Database Terkurasi"
              desc="Dilatih dengan dokumen resmi Kemenkes, BPJS, dan standar akreditasi rumah sakit terkini."
            />
            <FeatureCard 
              icon={<Shield className="w-8 h-8 text-accent-foreground" />}
              title="Private Vault"
              desc="Unggah SOP internal Anda dan biarkan AI kami membantu staf Anda menemukan prosedur dengan cepat."
            />
          </div>
        </div>
      </section>

      {/* Pricing / Supporter Section */}
      <section id="pricing" className="py-20 bg-muted/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground">Dukung Proyek Komunitas</h2>
            <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">
              Sirkular adalah proyek independen. Dengan berdonasi, Anda menjaga database tetap update dan server tetap berjalan.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Free Tier */}
            <div className="bg-card rounded-3xl p-8 shadow-lg shadow-black/5 border border-border flex flex-col">
              <h3 className="text-2xl font-bold mb-2">Tamu (Gratis)</h3>
              <p className="text-muted-foreground mb-6">Akses dasar untuk mencoba keandalan AI kami.</p>
              
              <ul className="space-y-4 mb-8 flex-1">
                <ListItem text="10x Pencarian AI per sesi" active />
                <ListItem text="Filter tipe Faskes" active />
                <ListItem text="Akses tautan resmi" active />
                <ListItem text="Ekspor dokumen (PDF/Excel)" active={false} />
                <ListItem text="Private Vault (Upload SOP)" active={false} />
              </ul>
              
              <Link 
                href="/chat"
                className="w-full py-4 rounded-xl font-bold text-foreground bg-muted hover:bg-border transition-colors text-center"
              >
                Coba Gratis
              </Link>
            </div>

            {/* Supporter Tier */}
            <div className="bg-gradient-to-br from-primary to-secondary p-1 rounded-3xl shadow-xl shadow-primary/20 transform md:-translate-y-4">
              <div className="bg-card rounded-[22px] p-8 h-full flex flex-col relative">
                <div className="absolute top-0 right-8 transform -translate-y-1/2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-4 py-1 rounded-full text-sm font-bold shadow-lg">
                  Rekomendasi
                </div>
                
                <h3 className="text-2xl font-bold mb-2 text-primary">Supporter</h3>
                <p className="text-muted-foreground mb-6">Akses tanpa batas dan fitur eksklusif produktivitas.</p>
                
                <ul className="space-y-4 mb-8 flex-1">
                  <ListItem text="Pencarian AI Tidak Terbatas" active />
                  <ListItem text="Filter tipe Faskes" active />
                  <ListItem text="Akses tautan resmi" active />
                  <ListItem text="Ekspor dokumen (PDF/Excel)" active />
                  <ListItem text="Private Vault (Upload SOP)" active />
                </ul>
                
                <Link 
                  href="/chat"
                  className="w-full py-4 rounded-xl font-bold text-white bg-gradient-to-r from-primary to-secondary hover:shadow-lg hover:shadow-primary/30 transition-all text-center"
                >
                  Jadi Supporter via Midtrans
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground py-12 text-center text-muted border-t border-white/10 mt-auto">
        <div className="flex items-center justify-center gap-2 mb-4 opacity-80">
          <Activity className="w-6 h-6" />
          <span className="font-display font-bold text-xl">Sirkular</span>
        </div>
        <p className="text-sm opacity-60">Knowledge Engine for Hospital Ecosystem</p>
        <p className="text-xs opacity-40 mt-8">&copy; {new Date().getFullYear()} Sirkular. All rights reserved.</p>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="p-8 rounded-2xl bg-muted/30 border border-border/50 hover:bg-white hover:shadow-xl hover:shadow-black/5 transition-all duration-300 group">
      <div className="w-16 h-16 rounded-xl bg-white shadow-sm border border-border flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-foreground mb-3">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{desc}</p>
    </div>
  );
}

function ListItem({ text, active }: { text: string, active: boolean }) {
  return (
    <li className="flex items-center gap-3">
      {active ? (
        <CheckCircle2 className="w-5 h-5 text-secondary shrink-0" />
      ) : (
        <XCircle className="w-5 h-5 text-muted-foreground/40 shrink-0" />
      )}
      <span className={active ? "text-foreground font-medium" : "text-muted-foreground"}>{text}</span>
    </li>
  );
}
