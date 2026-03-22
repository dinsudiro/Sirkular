import { useState, useRef } from "react";
import { Link } from "wouter";
import { format } from "date-fns";
import { 
  User, Database, Link as LinkIcon, ShieldCheck, 
  UploadCloud, FileText, Trash2, ExternalLink, Lock, AlertCircle, Loader2
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { DonationModal } from "@/components/payment/DonationModal";
import { getSessionId } from "@/lib/session";
import { 
  useGetSession, 
  useListDocuments, 
  useUploadDocument, 
  useDeleteDocument 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

export default function Dashboard() {
  const sessionId = getSessionId();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"profile" | "vault" | "links">("profile");
  const [isDonationOpen, setIsDonationOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: session, refetch: refetchSession } = useGetSession(sessionId);
  const { data: docsRes, isLoading: loadingDocs } = useListDocuments({ sessionId }, { query: { enabled: activeTab === 'vault' }});
  
  const uploadDoc = useUploadDocument({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      }
    }
  });
  
  const deleteDoc = useDeleteDocument({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      }
    }
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("Ukuran file maksimal 5MB");
      return;
    }

    try {
      await uploadDoc.mutateAsync({
        data: {
          sessionId,
          file
        }
      });
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err: any) {
      alert(err?.message || "Gagal mengunggah dokumen");
    }
  };

  const isSupporter = session?.isSupporter;

  return (
    <div className="min-h-screen bg-background flex flex-col pt-16 md:pt-20">
      <Navbar />
      
      <div className="max-w-5xl w-full mx-auto p-4 md:p-8 flex-1 flex flex-col md:flex-row gap-8">
        
        {/* Sidebar Nav */}
        <div className="w-full md:w-64 shrink-0 space-y-2">
          <TabButton 
            active={activeTab === "profile"} 
            onClick={() => setActiveTab("profile")}
            icon={<User className="w-5 h-5" />}
            label="Profil & Status"
          />
          <TabButton 
            active={activeTab === "vault"} 
            onClick={() => setActiveTab("vault")}
            icon={<Database className="w-5 h-5" />}
            label="Private Vault"
            badge={isSupporter ? undefined : <Lock className="w-3 h-3 ml-auto text-muted-foreground" />}
          />
          <TabButton 
            active={activeTab === "links"} 
            onClick={() => setActiveTab("links")}
            icon={<LinkIcon className="w-5 h-5" />}
            label="Akses Cepat"
          />
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-card rounded-2xl shadow-lg border border-border overflow-hidden min-h-[500px]">
          
          {/* PROFILE TAB */}
          {activeTab === "profile" && (
            <div className="p-8">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                  <User className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">Akun Guest_{sessionId.substring(0,6)}</h2>
                  <p className="text-muted-foreground">Sesi Anonim</p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div className="p-6 rounded-2xl border border-border bg-muted/30">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-semibold text-foreground">Status Akun</h3>
                    {isSupporter ? (
                      <ShieldCheck className="w-6 h-6 text-green-500" />
                    ) : (
                      <AlertCircle className="w-6 h-6 text-amber-500" />
                    )}
                  </div>
                  {isSupporter ? (
                    <div>
                      <p className="text-3xl font-bold text-green-600 mb-1">Supporter</p>
                      <p className="text-sm text-muted-foreground">Akses pencarian unlimited aktif.</p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-3xl font-bold text-foreground mb-1">Tamu</p>
                      <button 
                        onClick={() => setIsDonationOpen(true)}
                        className="mt-4 px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold w-full"
                      >
                        Upgrade ke Supporter
                      </button>
                    </div>
                  )}
                </div>

                <div className="p-6 rounded-2xl border border-border bg-muted/30">
                  <h3 className="font-semibold text-foreground mb-4">Penggunaan AI</h3>
                  <div className="flex items-end gap-2 mb-2">
                    <span className="text-4xl font-bold text-primary">{session?.searchCount || 0}</span>
                    <span className="text-muted-foreground mb-1">/ {isSupporter ? '∞' : session?.searchLimit || 10} Pencarian</span>
                  </div>
                  {!isSupporter && (
                    <div className="w-full h-2 bg-border rounded-full overflow-hidden mt-4">
                      <div 
                        className="h-full bg-primary transition-all" 
                        style={{ width: `${Math.min(((session?.searchCount || 0) / (session?.searchLimit || 10)) * 100, 100)}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* VAULT TAB */}
          {activeTab === "vault" && (
            <div className="p-8 h-full flex flex-col">
              <div className="mb-8">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  Private Vault <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-secondary/10 text-secondary border border-secondary/20 tracking-wider">Beta</span>
                </h2>
                <p className="text-muted-foreground">Unggah SOP atau laporan internal untuk konteks AI yang lebih spesifik.</p>
              </div>

              {!isSupporter ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-muted/30 rounded-2xl border border-dashed border-border">
                  <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center mb-4">
                    <Lock className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-bold mb-2">Fitur Khusus Supporter</h3>
                  <p className="text-muted-foreground max-w-sm mb-6">
                    Bantu kami dengan berdonasi untuk membuka akses penyimpanan dokumen privat untuk instansi Anda.
                  </p>
                  <button 
                    onClick={() => setIsDonationOpen(true)}
                    className="px-6 py-3 bg-gradient-to-r from-primary to-secondary text-white rounded-xl font-bold shadow-lg shadow-primary/20 hover:-translate-y-0.5 transition-all"
                  >
                    Buka Akses Sekarang
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Upload Area */}
                  <div 
                    className="border-2 border-dashed border-primary/30 bg-primary/5 rounded-2xl p-8 text-center cursor-pointer hover:bg-primary/10 transition-colors relative"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <input 
                      type="file" 
                      className="hidden" 
                      ref={fileInputRef} 
                      onChange={handleFileUpload}
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.txt"
                    />
                    {uploadDoc.isPending ? (
                      <div className="flex flex-col items-center">
                        <Loader2 className="w-10 h-10 text-primary animate-spin mb-3" />
                        <p className="font-medium text-primary">Mengunggah...</p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                        <UploadCloud className="w-10 h-10 text-primary mb-3" />
                        <p className="font-bold text-foreground">Klik untuk unggah dokumen</p>
                        <p className="text-xs text-muted-foreground mt-1">PDF, DOCX, XLSX (Maks 5MB)</p>
                      </div>
                    )}
                  </div>

                  {/* Document List */}
                  <div>
                    <h3 className="font-semibold mb-4">Dokumen Tersimpan</h3>
                    {loadingDocs ? (
                      <div className="flex justify-center p-4"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
                    ) : docsRes?.documents?.length === 0 ? (
                      <div className="text-center p-6 border rounded-xl bg-muted/10 text-muted-foreground text-sm">
                        Belum ada dokumen yang diunggah.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {docsRes?.documents?.map(doc => (
                          <div key={doc.id} className="flex items-center justify-between p-4 bg-white border border-border rounded-xl shadow-sm hover:border-primary/30 transition-colors">
                            <div className="flex items-center gap-3 overflow-hidden">
                              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                                <FileText className="w-5 h-5" />
                              </div>
                              <div className="overflow-hidden">
                                <p className="font-medium text-sm truncate">{doc.fileName}</p>
                                <p className="text-xs text-muted-foreground flex gap-2">
                                  <span>{(doc.fileSize / 1024).toFixed(1)} KB</span>
                                  <span>•</span>
                                  <span>{format(new Date(doc.createdAt), 'dd MMM yyyy')}</span>
                                </p>
                              </div>
                            </div>
                            <button 
                              onClick={() => deleteDoc.mutate({ id: doc.id })}
                              disabled={deleteDoc.isPending}
                              className="p-2 text-muted-foreground hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* LINKS TAB */}
          {activeTab === "links" && (
            <div className="p-8">
              <div className="mb-8">
                <h2 className="text-2xl font-bold">Akses Cepat</h2>
                <p className="text-muted-foreground">Tautan ke portal resmi ekosistem kesehatan Indonesia.</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <QuickLink 
                  title="Kementerian Kesehatan" 
                  url="https://kemkes.go.id" 
                  desc="Portal resmi regulasi dan informasi Kemenkes RI"
                />
                <QuickLink 
                  title="BPJS Kesehatan" 
                  url="https://bpjs-kesehatan.go.id" 
                  desc="Portal informasi JKN dan klaim"
                />
                <QuickLink 
                  title="SatuSehat" 
                  url="https://satusehat.kemkes.go.id" 
                  desc="Platform integrasi data kesehatan nasional"
                />
                <QuickLink 
                  title="PERSI" 
                  url="https://persi.or.id" 
                  desc="Perhimpunan Rumah Sakit Seluruh Indonesia"
                />
              </div>
            </div>
          )}
        </div>
      </div>
      
      <DonationModal 
        isOpen={isDonationOpen} 
        onClose={() => setIsDonationOpen(false)} 
        onSuccess={() => {
          setIsDonationOpen(false);
          refetchSession();
        }}
      />
    </div>
  );
}

function TabButton({ active, icon, label, badge, onClick }: { active: boolean, icon: React.ReactNode, label: string, badge?: React.ReactNode, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm ${
        active 
          ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
          : "hover:bg-muted text-muted-foreground hover:text-foreground"
      }`}
    >
      {icon}
      {label}
      {badge}
    </button>
  );
}

function QuickLink({ title, url, desc }: { title: string, url: string, desc: string }) {
  return (
    <a 
      href={url} 
      target="_blank" 
      rel="noopener noreferrer"
      className="block p-5 border border-border rounded-xl hover:border-primary/50 hover:shadow-md transition-all group bg-white"
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-bold text-foreground group-hover:text-primary transition-colors">{title}</h3>
        <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
    </a>
  );
}
