import { Link, useLocation } from "wouter";
import { Activity, MessageSquare, LayoutDashboard, ShieldCheck } from "lucide-react";
import { useGetSession } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/session";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function Navbar() {
  const [location] = useLocation();
  const sessionId = getSessionId();
  const { data: session } = useGetSession(sessionId);

  const isSupporter = session?.isSupporter;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20 group-hover:shadow-primary/40 group-hover:-translate-y-0.5 transition-all duration-300">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <span className="font-display font-bold text-xl bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
              Sirkular
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-6">
            <NavLink href="/" active={location === "/"}>Beranda</NavLink>
            <NavLink href="/chat" active={location === "/chat"}>AI Chat</NavLink>
            <NavLink href="/dashboard" active={location === "/dashboard"}>Dashboard</NavLink>
          </div>

          {/* Status Badge & Mobile CTA */}
          <div className="flex items-center gap-4">
            {session && (
              <div className={cn(
                "hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border",
                isSupporter 
                  ? "bg-secondary/10 text-secondary border-secondary/20 shadow-sm shadow-secondary/5" 
                  : "bg-muted text-muted-foreground border-border"
              )}>
                {isSupporter ? <ShieldCheck className="w-4 h-4" /> : <div className="w-2 h-2 rounded-full bg-muted-foreground/50" />}
                {isSupporter ? "Supporter" : "Tamu"}
              </div>
            )}
            
            <Link 
              href="/chat" 
              className="md:hidden px-4 py-2 rounded-lg bg-primary text-primary-foreground font-semibold text-sm shadow-lg shadow-primary/25 active:scale-95 transition-all"
            >
              Mulai Chat
            </Link>
          </div>
        </div>
      </div>
      
      {/* Mobile Navigation Bar (Bottom) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 glass border-t border-border/50 pb-safe">
        <div className="flex justify-around items-center h-16 px-4">
          <MobileNavLink href="/" icon={<Activity />} label="Beranda" active={location === "/"} />
          <MobileNavLink href="/chat" icon={<MessageSquare />} label="Chat" active={location === "/chat"} />
          <MobileNavLink href="/dashboard" icon={<LayoutDashboard />} label="Dashboard" active={location === "/dashboard"} />
        </div>
      </div>
    </nav>
  );
}

function NavLink({ href, active, children }: { href: string, active: boolean, children: React.ReactNode }) {
  return (
    <Link 
      href={href} 
      className={cn(
        "font-medium text-sm transition-all duration-200 hover:text-primary relative py-2",
        active ? "text-primary" : "text-muted-foreground"
      )}
    >
      {children}
      {active && (
        <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t-full" />
      )}
    </Link>
  );
}

function MobileNavLink({ href, icon, label, active }: { href: string, icon: React.ReactNode, label: string, active: boolean }) {
  return (
    <Link 
      href={href} 
      className={cn(
        "flex flex-col items-center justify-center w-full h-full gap-1 transition-colors",
        active ? "text-primary" : "text-muted-foreground hover:text-foreground"
      )}
    >
      <div className={cn("w-6 h-6", active && "animate-bounce")}>
        {icon}
      </div>
      <span className="text-[10px] font-medium">{label}</span>
    </Link>
  );
}
