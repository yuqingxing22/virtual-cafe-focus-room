// Only file data and presentation names are kept. Blob URLs belong to this page.
import { useEffect, useRef, useState } from "react";

async function store(mode, operation) {
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open("cafe-focus-wallpapers", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("pictures", { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction("pictures", mode);
      const request = operation(tx.objectStore("pictures"));
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export function useWallpapers() {
  const [pictures, setPictures] = useState([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const urls = useRef(new Map());
  function unpack({ id, name, blob }) {
    const src = URL.createObjectURL(blob);
    urls.current.set(id, src);
    return { id, name, src, personal: true };
  }
  useEffect(() => {
    let stopped = false;
    const current = urls.current;
    store("readonly", (table) => table.getAll()).then((items) => {
      if (!stopped) setPictures(items.reverse().map(unpack));
    }).catch(() => {
      if (!stopped) setError("storageError");
    }).finally(() => { if (!stopped) setReady(true); });
    return () => {
      stopped = true;
      current.forEach((url) => URL.revokeObjectURL(url));
      current.clear();
    };
  }, []);

  async function add(file) {
    if (!file || !ready) return;
    setError("");
    const image = new Image();
    try {
      if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 15 * 1024 * 1024) {
        throw new Error();
      }
      image.src = URL.createObjectURL(file);
      await image.decode();
      if (!image.naturalWidth || image.naturalWidth * image.naturalHeight > 40000000) throw new Error();
    } catch {
      setError("imageError");
      return;
    } finally {
      if (image.src) URL.revokeObjectURL(image.src);
    }
    const item = { id: "local-" + Date.now() + "-" + crypto.getRandomValues(new Uint32Array(1))[0],
      name: file.name.replace(/\.[^.]+$/, "").slice(0, 80) || file.name, blob: file.slice(0, file.size, file.type) };
    try {
      await store("readwrite", (table) => table.add(item));
      const picture = unpack(item);
      setPictures((items) => [picture, ...items]);
      return picture.id;
    } catch { setError("storageError"); }
  }

  async function remove(id) {
    try {
      await store("readwrite", (table) => table.delete(id));
      setPictures((items) => items.filter((item) => item.id !== id));
      URL.revokeObjectURL(urls.current.get(id));
      urls.current.delete(id);
      setError("");
      return true;
    } catch { setError("storageError"); }
  }
  return { pictures, ready, error, add, remove };
}

// Check the same-origin release marker. Never reload a running timer or player.
export function useStudioUpdate() {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    const version = import.meta.env.VITE_APP_VERSION;
    if (!version) return;
    let lastCheck = Date.now();
    const check = async () => {
      if (document.hidden || Date.now() - lastCheck < 60000) return;
      lastCheck = Date.now();
      try {
        const response = await fetch("/studio-version.json", { cache: "no-store" });
        if (response.ok) {
          const release = await response.json();
          if (release.version && release.version !== version) setAvailable(true);
        }
      } catch { /* Keep the current studio usable while offline. */ }
    };
    const timer = setInterval(check, 30 * 60 * 1000);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);
  return available;
}
