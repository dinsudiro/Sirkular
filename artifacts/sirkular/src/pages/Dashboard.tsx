import { useState, useRef } from "react";
import { format } from "date-fns";
import { 
  User, Database, Link as LinkIcon,
  UploadCloud, FileText, Trash2, ExternalLink, Loader2, MessageSquare
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { getSessionId } from "@/lib/session";
import { 
  useGetSession, 
  useListDocuments, 
  useUploadDocument, 
  useDeleteDocument 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";

export default function Dashboard() {
  const sessionId = getSessionId();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"profile" | "vault" | "links">("profile");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: session } = useGetSession(sessionId);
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

    if (file.size > 10 * 1024 * 1024) {
      alert("Ukuran file maksimal 10MB");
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
            label="Profil & Sesi"
          />
          <TabButton 
            active={activeTab === "vault"} 
            onClick={() => setActiveTab("vault")}
            icon={<Database className="w-5 h-5" />}
            label="Private Vault"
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
                  <h2 className="text-2xl font-bold">Sesi Anonim</h2>
                  <p className="text-muted-foreground text-sm font-mono">{sessionId.substring(0, 16)}...</p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div className="p-6 rounded-2xl border border-border bg-muted/30">
                  <h3 className="font-semibold text-foreground mb-1">Penggunaan AI</h3>
                  <div className="flex items-end gap-2 mt-4">
                    <span className="text-4xl font-bold text-primary">{session?.searchCount || 0}</span>
                    <span className="text-muted-foreground mb-1">pencarian</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">Tidak ada batasan. Gunakan sepuasnya.</p>
                </div>

                <div className="p-6 rounded-2xl border border-border bg-primary/5">
                  <h3 className="font-semibold text-foreground mb-3">Mulai Bertanya</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Tanyakan regulasi, SOP, kebijakan BPJS, atau standar akreditasi faskes Anda.
                  </p>
                  <Link
                    href="/chat"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors"
                  >
                    <MessageSquare className="w-4 h-4" /> Buka AI Chat
                  </Link>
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
                <p className="text-muted-foreground">Unggah SOP atau laporan internal Anda. Tersedia gratis untuk semua pengguna.</p>
              </div>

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
                      <p className="text-xs text-muted-foreground mt-1">PDF, DOCX, XLSX, TXT (Maks 10MB)</p>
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
                <QuickLink 
                  title="Dinkes" 
                  url="https://www.kemkes.go.id/id/profil/dinas-kesehatan-provinsi" 
                  desc="Dinas Kesehatan Provinsi seluruh Indonesia"
                />
                <QuickLink 
                  title="Komisi Akreditasi RS" 
                  url="https://kars.or.id" 
                  desc="Komisi Akreditasi Rumah Sakit Indonesia"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TabButton({ active, icon, label, onClick }: { active: boolean, icon: React.ReactNode, label: string, onClick: () => void }) {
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
