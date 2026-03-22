import { Link } from "wouter";
import { ArrowRight, Search, Database, Shield, FileText, Activity, MessageSquare } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";

export default function Home() {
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
            AI Assistant untuk Ekosistem Rumah Sakit · Gratis Sepenuhnya
          </div>
          
          <h1 className="text-5xl md:text-7xl font-display font-extrabold tracking-tight text-foreground max-w-4xl mx-auto leading-tight mb-6">
            Keputusan Cepat.<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
              Regulasi Tepat.
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Sirkular memberdayakan profesional kesehatan dengan jawaban instan berbasis data terkurasi untuk efisiensi manajerial dan kepatuhan regulasi. <strong>100% gratis, tanpa batasan.</strong>
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              href="/chat"
              className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-white bg-gradient-to-r from-primary to-secondary shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2 text-lg"
            >
              Mulai Chat Sekarang <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/dashboard"
              className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-foreground bg-white border-2 border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-lg"
            >
              Lihat Dashboard
            </Link>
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
              icon={<Shield className="w-8 h-8 text-primary" />}
              title="Private Vault"
              desc="Unggah SOP internal Anda dan biarkan AI kami membantu staf Anda menemukan prosedur dengan cepat."
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-muted/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground">Cara Kerja Sirkular</h2>
            <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">
              Tiga langkah sederhana untuk mendapatkan jawaban regulasi yang akurat.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <StepCard
              step="1"
              icon={<MessageSquare className="w-7 h-7 text-primary" />}
              title="Ajukan Pertanyaan"
              desc="Ketik pertanyaan Anda tentang regulasi, SOP, atau kebijakan BPJS dalam bahasa natural."
            />
            <StepCard
              step="2"
              icon={<Search className="w-7 h-7 text-primary" />}
              title="Pilih Jenis Faskes"
              desc="Filter jawaban berdasarkan jenis fasilitas: Rumah Sakit, Klinik, atau Puskesmas."
            />
            <StepCard
              step="3"
              icon={<FileText className="w-7 h-7 text-primary" />}
              title="Dapatkan Jawaban"
              desc="AI memberikan jawaban lengkap dengan referensi regulasi yang relevan dan terverifikasi."
            />
          </div>

          <div className="text-center mt-12">
            <Link 
              href="/chat"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-white bg-gradient-to-r from-primary to-secondary shadow-lg shadow-primary/25 hover:-translate-y-0.5 transition-all text-lg"
            >
              Coba Sekarang — Gratis <ArrowRight className="w-5 h-5" />
            </Link>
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

function StepCard({ step, icon, title, desc }: { step: string, icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="relative p-8 rounded-2xl bg-card border border-border shadow-sm text-center">
      <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-primary text-white font-bold text-sm flex items-center justify-center shadow-md shadow-primary/30">
        {step}
      </div>
      <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4 mt-2">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-foreground mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
    </div>
  );
}
