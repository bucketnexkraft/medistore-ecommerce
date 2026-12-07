"use client";

import { useEffect } from "react";

type TawkApi = {
  onLoad?: () => void;
  showWidget?: () => void;
  hideWidget?: () => void;
  minimize?: () => void;
};

declare global {
  interface Window {
    Tawk_API?: TawkApi;
    Tawk_LoadStart?: Date;
  }
}

export function TawkChatSupport({ propertyId, widgetId, hidden }: {
  propertyId: string;
  widgetId: string;
  hidden: boolean;
}) {
  useEffect(() => {
    if (hidden) {
      const api = window.Tawk_API;
      if (api) {
        api.onLoad = () => {
          api.minimize?.();
          api.hideWidget?.();
        };
        api.minimize?.();
        api.hideWidget?.();
      }
      return;
    }

    if (!/^[a-f0-9]{24}$/.test(propertyId) || !/^[a-zA-Z0-9]{1,64}$/.test(widgetId)) return;

    const api = window.Tawk_API = window.Tawk_API || {};
    const syncVisibility = () => {
      api.showWidget?.();
    };
    api.onLoad = syncVisibility;
    const scriptId = "storefront-tawk-widget";
    if (!document.getElementById(scriptId)) {
      window.Tawk_LoadStart = new Date();
      const script = document.createElement("script");
      script.id = scriptId;
      script.async = true;
      script.src = "https://embed.tawk.to/" + propertyId + "/" + widgetId;
      script.charset = "UTF-8";
      script.setAttribute("crossorigin", "*");
      document.head.appendChild(script);
    }
    syncVisibility();

    return () => {
      api.onLoad = () => { api.hideWidget?.(); };
      api.hideWidget?.();
    };
  }, [propertyId, widgetId, hidden]);


  return null;
}
