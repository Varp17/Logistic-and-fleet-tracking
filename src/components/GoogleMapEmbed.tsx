interface GoogleMapEmbedProps {
  title?: string;
  query?: string;
  origin?: string;
  destination?: string;
  zoom?: number;
}

const GOOGLE_MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

const GoogleMapEmbed: React.FC<GoogleMapEmbedProps> = ({
  title = 'Google Map',
  query,
  origin,
  destination,
  zoom = 12,
}) => {
  if (!GOOGLE_MAPS_KEY) {
    return (
      <div className="google-map-setup">
        <strong>{title}</strong>
        <p>Real Google Maps is ready. Add VITE_GOOGLE_MAPS_API_KEY to .env.local and enable Maps Embed API in Google Cloud.</p>
      </div>
    );
  }

  const params = new URLSearchParams({ key: GOOGLE_MAPS_KEY });
  let mode = 'place';

  if (origin && destination) {
    mode = 'directions';
    params.set('origin', origin);
    params.set('destination', destination);
  } else {
    params.set('q', query || title);
    params.set('zoom', String(zoom));
  }

  return (
    <iframe
      className="google-map-frame"
      title={title}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      allowFullScreen
      src={`https://www.google.com/maps/embed/v1/${mode}?${params.toString()}`}
    />
  );
};

export default GoogleMapEmbed;
