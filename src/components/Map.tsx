"use client";
import { useState } from "react";
/** The map loads only when asked for. It keeps the page fast and sends nothing to Google before that. */
export function Map({ place }: { place: string }) {
  const [open, setOpen] = useState(false);
  const q = encodeURIComponent(place);
  return (
    <div className="map">
      {open ? <iframe title={`Map of ${place}`} src={`https://www.google.com/maps?q=${q}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        : <><p>{place}</p><button className="button plain" onClick={() => setOpen(true)}>Show the map</button><a href={`https://www.google.com/maps/dir/?api=1&destination=${q}`} rel="noopener">Get directions</a></>}
    </div>
  );
}
