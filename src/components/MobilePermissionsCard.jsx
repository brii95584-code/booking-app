import { useEffect } from "react";

export function MobilePermissionsCard() {
  useEffect(() => {
    const runPermissionFlow = async () => {
      if (typeof window === "undefined") return;

      const hasPrompted = sessionStorage.getItem("STYLO-permissions-prompted");
      if (hasPrompted) return;

      sessionStorage.setItem("STYLO-permissions-prompted", "true");

      if (typeof Notification !== "undefined" && Notification.permission === "default") {
        await Notification.requestPermission();
      }

      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(() => {}, () => {});
      }

      if (navigator.mediaDevices?.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          stream.getTracks().forEach((track) => track.stop());
        } catch {
          // Ignore if the user denies or blocks camera access.
        }
      }
    };

    runPermissionFlow();
  }, []);

  return null;
}

