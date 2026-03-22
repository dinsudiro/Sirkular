import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";
import { getSessionId } from "@/lib/session";
import { useCreateSession } from "@workspace/api-client-react";

import Home from "./pages/Home";
import Chat from "./pages/Chat";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/not-found";

const queryClient = new QueryClient();

// Initializer ensures session exists on backend before rendering routes deeply
function AppInitializer({ children }: { children: React.ReactNode }) {
  const sessionId = getSessionId();
  const createSession = useCreateSession();

  useEffect(() => {
    // Fire and forget, backend will upsert
    createSession.mutate({ data: { sessionId } });
  }, [sessionId]);

  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/chat" component={Chat} />
      <Route path="/dashboard" component={Dashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AppInitializer>
            <Router />
          </AppInitializer>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
