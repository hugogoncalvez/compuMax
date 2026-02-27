"use client";

import { useState, useEffect, useCallback } from "react";
import { Download, X, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

// Funciones helper para verificar estado inicial
const getIsInstalled = (): boolean => {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(display-mode: standalone)").matches;
};

const getIsIOS = (): boolean => {
  if (typeof window === "undefined") return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !(window as unknown as { MSStream?: unknown }).MSStream
  );
};

const wasPromptDismissed = (): boolean => {
  if (typeof window === "undefined") return false;
  const dismissed = localStorage.getItem("pwa-prompt-dismissed");
  if (!dismissed) return false;
  const dismissedTime = parseInt(dismissed);
  // Mostrar de nuevo después de 7 días
  return Date.now() - dismissedTime < 7 * 24 * 60 * 60 * 1000;
};

export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(getIsInstalled);
  const [isIOS] = useState(getIsIOS);

  const handleBeforeInstallPrompt = useCallback((e: Event) => {
    e.preventDefault();
    setDeferredPrompt(e as BeforeInstallPromptEvent);

    // Verificar si no fue descartado recientemente
    if (!wasPromptDismissed()) {
      // Mostrar el prompt después de un pequeño delay
      setTimeout(() => {
        setShowPrompt(true);
      }, 2000);
    }
  }, []);

  useEffect(() => {
    // No hacer nada si ya está instalado
    if (isInstalled) return;

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
    };
  }, [isInstalled, handleBeforeInstallPrompt]);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    // Mostrar el prompt de instalación
    await deferredPrompt.prompt();

    // Esperar la respuesta del usuario
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === "accepted") {
      setIsInstalled(true);
    }

    setDeferredPrompt(null);
    setShowPrompt(false);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem("pwa-prompt-dismissed", Date.now().toString());
  };

  // No mostrar si ya está instalado
  if (isInstalled) return null;

  // No mostrar en iOS automáticamente (requiere instrucciones manuales)
  if (isIOS) {
    return (
      <Card className="fixed bottom-4 left-4 right-4 z-50 max-w-md mx-auto shadow-lg border-blue-500/20 bg-gradient-to-br from-blue-50 to-white dark:from-slate-900 dark:to-slate-800 md:left-auto md:right-4">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-blue-500" />
              Instalar ServiTech
            </CardTitle>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={handleDismiss}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pb-4">
          <CardDescription className="text-sm mb-3">
            Para instalar la app en tu iPhone/iPad:
          </CardDescription>
          <ol className="text-sm space-y-2 text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold shrink-0">
                1
              </span>
              Toca el botón &quot;Compartir&quot;{" "}
              <span className="inline-flex items-center">
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M16.5 6a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm0 2a1 1 0 0 1 1 1v10a1 1 0 0 1-2 0V9a1 1 0 0 1 1-1zm-9-2a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm0 2a1 1 0 0 1 1 1v10a1 1 0 0 1-2 0V9a1 1 0 0 1 1-1zm9 12a3 3 0 1 1 0-6 3 3 0 0 1 0 6z" />
                </svg>
              </span>{" "}
              en Safari
            </li>
            <li className="flex items-start gap-2">
              <span className="bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold shrink-0">
                2
              </span>
              Desplázate y toca &quot;Agregar a pantalla de inicio&quot;
            </li>
            <li className="flex items-start gap-2">
              <span className="bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold shrink-0">
                3
              </span>
              Toca &quot;Agregar&quot; en la esquina superior derecha
            </li>
          </ol>
        </CardContent>
      </Card>
    );
  }

  // Mostrar prompt para Android/Desktop
  if (!showPrompt || !deferredPrompt) return null;

  return (
    <Card className="fixed bottom-4 left-4 right-4 z-50 max-w-md mx-auto shadow-lg border-green-500/20 bg-gradient-to-br from-green-50 to-white dark:from-slate-900 dark:to-slate-800 md:left-auto md:right-4 animate-in slide-in-from-bottom-4 duration-300">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Download className="h-5 w-5 text-green-500" />
            Instalar ServiTech
          </CardTitle>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={handleDismiss}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pb-4">
        <CardDescription className="text-sm mb-3">
          Instala la aplicación en tu dispositivo para un acceso más rápido y
          funcionamiento sin conexión.
        </CardDescription>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleDismiss}
            className="flex-1"
          >
            Ahora no
          </Button>
          <Button
            size="sm"
            onClick={handleInstall}
            className="flex-1 bg-green-600 hover:bg-green-700"
          >
            <Download className="h-4 w-4 mr-2" />
            Instalar
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
