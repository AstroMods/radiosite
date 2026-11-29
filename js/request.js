// Vantix Radio - Song Request System (AzuraCast)

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("requestForm");
    const result = document.getElementById("result");
    if (!form || !result) return;

    const BASE = "https://broadcast.vyrixhosting.tech";
    const STATION = "vantix_radio";
    const API = `${BASE}/api/station/${STATION}/requests`;

    // Container for search results, created under the status text
    const list = document.createElement("div");
    list.style.cssText = "margin-top:12px;display:flex;flex-direction:column;gap:8px;";
    result.insertAdjacentElement("afterend", list);

    function setStatus(text, color) {
        result.textContent = text;
        result.style.color = color;
    }

    async function requestSong(item, button) {
        button.disabled = true;
        setStatus("📡 Sending request...", "#38bdf8");

        try {
            const res = await fetch(item.request_url, { method: "POST" });
            let data = {};
            try { data = await res.json(); } catch (_) {}

            if (res.ok) {
                setStatus(`✅ Requested: ${item.song.artist} - ${item.song.title}`, "#22c55e");
                list.innerHTML = "";
                form.reset();
            } else {
                setStatus(`⚠️ ${data.message || "Request failed."}`, "#f59e0b");
                button.disabled = false;
            }
        } catch (err) {
            console.error(err);
            setStatus("❌ Could not reach the station.", "#ef4444");
            button.disabled = false;
        }
    }

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        list.innerHTML = "";

        const artist = document.getElementById("artist").value.trim();
        const title = document.getElementById("title").value.trim();

        if (!artist && !title) {
            setStatus("⚠️ Enter an artist or a song title.", "#f59e0b");
            return;
        }

        if (artist.length > 60 || title.length > 100) {
            setStatus("⚠️ One or more fields are too long.", "#ef4444");
            return;
        }

        setStatus("🔎 Searching...", "#38bdf8");

        try {
            const phrase = `${artist} ${title}`.trim();
            const res = await fetch(`${API}?searchPhrase=${encodeURIComponent(phrase)}&rowCount=8`);
            if (!res.ok) throw new Error(`Status ${res.status}`);

            const data = await res.json();
            const rows = data.rows || [];

            if (!rows.length) {
                setStatus("😕 No matching songs in our library.", "#f59e0b");
                return;
            }

            setStatus("🎵 Pick a song to request:", "#38bdf8");

            rows.forEach(item => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.textContent = `${item.song.artist} - ${item.song.title}`;
                btn.style.cssText =
                    "padding:10px 14px;border-radius:8px;border:1px solid #334155;" +
                    "background:#0f172a;color:#e2e8f0;cursor:pointer;text-align:left;";
                btn.addEventListener("click", () => requestSong(item, btn));
                list.appendChild(btn);
            });
        } catch (err) {
            console.error(err);
            setStatus("❌ Failed to search the library.", "#ef4444");
        }
    });
});
