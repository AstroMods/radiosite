// Vantix Radio - Listener Counter (AzuraCast)

document.addEventListener("DOMContentLoaded", () => {
    const counter = document.getElementById("listenerCount");

    if (!counter) {
        console.warn("Listener counter element missing");
        return;
    }

    const BASE = "https://broadcast.vyrixhosting.tech";
    const STATION = "vantix_radio";
    const API = `${BASE}/api/nowplaying/${STATION}`;
    const REFRESH_TIME = 5000;

    function setOffline() {
        counter.textContent = "0";
        counter.classList.remove("online");
        counter.classList.add("offline");
    }

    function setOnline(listeners) {
        counter.textContent = listeners.toLocaleString();
        counter.classList.remove("offline");
        counter.classList.add("online");
    }

    async function updateListeners() {
        try {
            const res = await fetch(API, { cache: "no-store" });
            if (!res.ok) throw new Error(`Status ${res.status}`);

            const data = await res.json();
            const listeners = Number(data?.listeners?.current);

            if (data?.is_online && !Number.isNaN(listeners)) {
                setOnline(listeners);
            } else {
                setOffline();
            }
        } catch (err) {
            console.error("Listener count error:", err);
            setOffline();
        }
    }

    // Initial load
    updateListeners();

    // Update every 5 seconds
    setInterval(updateListeners, REFRESH_TIME);
});
