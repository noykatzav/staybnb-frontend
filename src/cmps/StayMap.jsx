import { APIProvider, Map, AdvancedMarker, useMap } from '@vis.gl/react-google-maps'
import { getStayDuration } from '../services/stay/util.service'

import { useEffect, useRef } from 'react'

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
const MAP_ID = import.meta.env.VITE_GOOGLE_MAP_ID

function StayMapContent({ stays, destination, mapView, filterBy = {}, filterWithDefaultDates = {}, onBoundsChange, markerType = 'price' }) {

    const map = useMap()

    const isProgrammaticFit = useRef(false)
    const hasMapInitialized = useRef(false)
    const isUserInteraction = useRef(false)

    const validStays = stays.filter(stay =>
        Number.isFinite(stay.loc?.lat) &&
        Number.isFinite(stay.loc?.lng)
    )

    const stayDuration = filterWithDefaultDates
        ? getStayDuration(filterWithDefaultDates)
        : 0

    // Listen for map movement
    useEffect(() => {
        if (!map) return

        const dragListener = map.addListener('dragstart', () => {
            isUserInteraction.current = true
        })

        const zoomListener = map.addListener('zoom_changed', () => {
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
            const center = map.getCenter()
            const zoom = map.getZoom()

            onBoundsChange?.({
                north: northEast.lat(),
                east: northEast.lng(),
                south: southWest.lat(),
                west: southWest.lng(),
                centerLat: center.lat(),
                centerLng: center.lng(),
                zoom
            })
        })

        return () => {
            dragListener.remove()
            idleListener.remove()
            zoomListener.remove()
        }
    }, [map, onBoundsChange])

    // Fit map to stays when destination changes
    useEffect(() => {
        if (!map || !destination || mapView || !validStays.length) return
        const bounds = new google.maps.LatLngBounds()

        validStays.forEach(stay => {
            bounds.extend({
                lat: stay.loc.lat,
                lng: stay.loc.lng
            })
        })

        isProgrammaticFit.current = true

        map.fitBounds(bounds, 50)

    }, [map, stays, destination, mapView])

    useEffect(() => {
        if (!map || !mapView) return

        const currentCenter = map.getCenter()
        const currentZoom = map.getZoom()

        const isSameCenter =
            Math.abs(currentCenter.lat() - mapView.center.lat) < 0.000001 &&
            Math.abs(currentCenter.lng() - mapView.center.lng) < 0.000001

        if (isSameCenter && currentZoom === mapView.zoom) return

        map.setCenter(mapView.center)
        map.setZoom(mapView.zoom)

    }, [map, mapView])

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
                    {markerType === 'home' ? (
                        <div className="stay-map-home-marker">
                            <img src="/icons/home.svg" alt="Property location" />
                        </div>
                    ) : (
                        <div className="stay-map-marker">
                            {stayDuration > 0 ? (
                                <>
                                    ₪<span>{(stay.price * stayDuration).toLocaleString()}</span>
                                </>
                            ) : (
                                <>
                                    ₪<span>{stay.price.toLocaleString()}</span>
                                </>
                            )}
                        </div>
                    )}
                </AdvancedMarker>
            ))}
        </>
    )
}

export function StayMap({ stays, destination, mapView, filterBy, filterWithDefaultDates, onBoundsChange, markerType = 'price' }) {

    return (
        <APIProvider apiKey={API_KEY}>
            <Map
                mapId={MAP_ID}
                defaultCenter={{ lat: 32.0853, lng: 34.7818 }}
                defaultZoom={10}
                gestureHandling="greedy"
                style={{ width: '100%', height: '100%' }}
                disableDefaultUI={true}
                zoomControl={true}
            >

                <StayMapContent
                    stays={stays}
                    destination={destination}
                    mapView={mapView}
                    filterBy={filterBy}
                    filterWithDefaultDates={filterWithDefaultDates}
                    onBoundsChange={onBoundsChange}
                    markerType={markerType}
                />
            </Map>
        </APIProvider>
    )
}