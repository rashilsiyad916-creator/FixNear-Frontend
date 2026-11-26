import { environment } from 'src/environments/environment';

declare global {
  interface Window {
    google?: any;
    __fixnearGoogleMapsLoading?: Promise<any> | null;
  }
}

export function getGoogleMapsApiKey(): string {
  return (environment.googleMapsApiKey || '').trim();
}

export function hasGoogleMapsApiKey(): boolean {
  return !!getGoogleMapsApiKey();
}

export function loadGoogleMaps(): Promise<any | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.google?.maps) return Promise.resolve(window.google.maps);

  const key = getGoogleMapsApiKey();
  if (!key) return Promise.resolve(null);

  if (window.__fixnearGoogleMapsLoading) {
    return window.__fixnearGoogleMapsLoading;
  }

  window.__fixnearGoogleMapsLoading = new Promise((resolve) => {
    const existing = document.querySelector('script[data-fixnear-google-maps="true"]') as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener('load', () => resolve(window.google?.maps || null), { once: true });
      existing.addEventListener('error', () => resolve(null), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&libraries=places&v=weekly`;
    script.async = true;
    script.defer = true;
    script.dataset['fixnearGoogleMaps'] = 'true';
    script.onload = () => resolve(window.google?.maps || null);
    script.onerror = () => {
      console.warn('Google Maps JS API failed to load. Falling back to embed/link map.');
      resolve(null);
    };
    document.head.appendChild(script);
  });

  return window.__fixnearGoogleMapsLoading;
}
