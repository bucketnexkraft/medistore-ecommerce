import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { getPreference } from "../../api/preference";

let loadedWidget = null;
let desiredWidget = null;
let widgetReady = false;
let switchingWidget = null;

function syncWidget() {
  const api = window.Tawk_API;
  if (!api || !widgetReady) return;

  if (!desiredWidget) {
    api.minimize?.();
    api.hideWidget?.();
    return;
  }

  if (switchingWidget) {
    api.hideWidget?.();
    return;
  }

  if (loadedWidget !== desiredWidget) {
    const target = desiredWidget;
    const [propertyId, widgetId] = target.split("/");
    api.hideWidget?.();
    switchingWidget = target;
    api.switchWidget({ propertyId, widgetId }, (error) => {
      switchingWidget = null;
      if (error) {
        console.error("Failed to switch admin chat widget", error);
        return;
      }
      loadedWidget = target;
      syncWidget();
    });
    return;
  }

  api.showWidget?.();
}

function TawkWidget({ propertyId, widgetId }) {
  useEffect(() => {
    desiredWidget = propertyId + "/" + widgetId;
    const api = window.Tawk_API = window.Tawk_API || {};
    api.onLoad = () => {
      widgetReady = true;
      syncWidget();
    };

    if (!document.getElementById("admin-tawk-widget")) {
      loadedWidget = desiredWidget;
      widgetReady = false;
      window.Tawk_LoadStart = new Date();
      api.customStyle = { zIndex: 1000 };
      const script = document.createElement("script");
      script.id = "admin-tawk-widget";
      script.async = true;
      script.src = "https://embed.tawk.to/" + desiredWidget;
      script.charset = "UTF-8";
      script.setAttribute("crossorigin", "*");
      document.head.appendChild(script);
    }
    syncWidget();

    return () => {
      desiredWidget = null;
      syncWidget();
    };
  }, [propertyId, widgetId]);

  return null;
}

export default function AdminChatSupport() {
  const accessToken = useSelector((state) => state.auth.accessToken);
  const companyId = useSelector((state) => state.auth.company_id);
  const [configuration, setConfiguration] = useState(null);

  useEffect(() => {
    let cancelled = false;
    let requestId = 0;
    setConfiguration(null);
    if (!accessToken || !companyId) return;

    const loadConfiguration = async () => {
      const currentRequest = ++requestId;
      try {
        const response = await getPreference(companyId, accessToken);
        if (cancelled || currentRequest !== requestId) return;
        const preferences = Array.isArray(response?.data) ? response.data : [];
        const readValue = (key) => String(preferences.find((entry) => entry?.key === key)?.value || "").trim();
        const propertyId = readValue("tawk_property_id");
        const widgetId = readValue("tawk_widget_id");
        const valid = readValue("chat_support_channel").toLowerCase() === "tawk"
          && /^[a-f0-9]{24}$/.test(propertyId)
          && /^[a-zA-Z0-9]{1,64}$/.test(widgetId);
        setConfiguration(valid ? { companyId, accessToken, propertyId, widgetId } : null);
      } catch (error) {
        if (!cancelled && currentRequest === requestId) {
          setConfiguration(null);
          console.error("Failed to load admin chat support", error);
        }
      }
    };

    const refresh = () => {
      setConfiguration(null);
      void loadConfiguration();
    };
    void loadConfiguration();
    window.addEventListener("chat-support-updated", refresh);
    return () => {
      cancelled = true;
      window.removeEventListener("chat-support-updated", refresh);
    };
  }, [accessToken, companyId]);

  if (!configuration || configuration.companyId !== companyId || configuration.accessToken !== accessToken) return null;
  return <TawkWidget propertyId={configuration.propertyId} widgetId={configuration.widgetId} />;
}
