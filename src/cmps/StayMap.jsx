import { APIProvider, Map, AdvancedMarker, useMap } from '@vis.gl/react-google-maps'

import { useEffect, useRef } from 'react'

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
const MAP_ID = import.meta.env.VITE_GOOGLE_MAP_ID

function StayMapContent({ stays, destination, onBoundsChange }) {
    const map = useMap()

    const isProgrammaticFit = useRef(false)
    const hasMapInitialized = useRef(false)
    const isUserInteraction = useRef(false)

    const validStays = stays.filter(stay =>
        Number.isFinite(stay.loc?.lat) &&
        Number.isFinite(stay.loc?.lng)
    )

    // Listen for map movement
    useEffect(() => {
        if (!map) return

        const dragListener = map.addListener('dragstart', () => {
            isUserInteraction.current = true
        })

        const idleListener = map.addListener('idle', () => {
            if (isProgrammaticFit.current) {
                isProgrammaticFit.current = false
                hasMapInitialized.current = true
                return
            }

            if (!hasMapInitialized.current) {
                hasMapInitialized.current = true
                return
            }

            if (!isUserInteraction.current) return

            isUserInteraction.current = false

            const bounds = map.getBounds()
            if (!bounds) return

            const northEast = bounds.getNorthEast()
            const southWest = bounds.getSouthWest()

            onBoundsChange({
                north: northEast.lat(),
                east: northEast.lng(),
                south: southWest.lat(),
                west: southWest.lng()
            })
        })

        return () => {
            dragListener.remove()
            idleListener.remove()
        }
    }, [map, onBoundsChange])

    // Fit map to stays when destination changes
    useEffect(() => {
        if (!map || !destination || !validStays.length) return

        const bounds = new google.maps.LatLngBounds()

        validStays.forEach(stay => {
            bounds.extend({
                lat: stay.loc.lat,
                lng: stay.loc.lng
            })
        })

        isProgrammaticFit.current = true

        map.fitBounds(bounds, 50)

    }, [map, stays, destination])

    return (
        <>
            {validStays.map(stay => (
                <AdvancedMarker
                    key={stay._id}
                    position={{
                        lat: stay.loc.lat,
                        lng: stay.loc.lng
                    }}
                >                    
                    <div className="stay-map-marker">
                        ₪{stay.price}
                    </div>
                </AdvancedMarker>
            ))}
        </>
    )
}

export function StayMap({ stays, destination, onBoundsChange }) {
    return (
        <APIProvider apiKey={API_KEY}>
            <Map
                mapId={MAP_ID}
                defaultCenter={{ lat: 32.0853, lng: 34.7818 }}
                defaultZoom={10}
                style={{ width: '100%', height: '100%' }}
                disableDefaultUI={true}
                gestureHandling="greedy"
            >

                <StayMapContent 
                    stays={stays} 
                    destination={destination}
                    onBoundsChange={onBoundsChange} />
            </Map>
        </APIProvider>
    )
}