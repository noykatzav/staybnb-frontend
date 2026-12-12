import { APIProvider, Map, AdvancedMarker, useMap } from '@vis.gl/react-google-maps'

import { useEffect } from 'react'

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
const MAP_ID = import.meta.env.VITE_GOOGLE_MAP_ID

function StayMapContent({ stays }) {
    const map = useMap()

    const validStays = stays.filter(stay =>
        Number.isFinite(stay.loc?.lat) &&
        Number.isFinite(stay.loc?.lng)
    )

    useEffect(() => {
        if (!map || !validStays.length) return

        const bounds = new google.maps.LatLngBounds()

        validStays.forEach(stay => {
            bounds.extend({
                lat: stay.loc.lat,
                lng: stay.loc.lng
            })
        })

        map.fitBounds(bounds, 50)

    }, [map, stays])

    return (
        <>
            {validStays.map(stay => (
                <AdvancedMarker
                    key={stay._id}
                    position={{
                        lat: stay.loc.lat,
                        lng: stay.loc.lng
                    }}
                />
            ))}
        </>
    )
}

export function StayMap({ stays }) {
    return (
        <APIProvider apiKey={API_KEY}>
            <Map
                mapId={MAP_ID}
                defaultCenter={{ lat: 32.0853, lng: 34.7818 }}
                defaultZoom={12}
            >
                <StayMapContent stays={stays} />
            </Map>
        </APIProvider>
    )
}
