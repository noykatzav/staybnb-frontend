import { APIProvider, Map } from '@vis.gl/react-google-maps'

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY

export function StayMap() {
    const mapStyles =[
        // Background / land
        {
            elementType: 'geometry',
            stylers: [{ color: '#f5f5f2' }],
        },

        // Water – sea, lakes
        {
            featureType: 'water',
            elementType: 'geometry',
            stylers: [{ color: '#dceef3' }],
        },

        // Parks and green areas
        {
            featureType: 'poi.park',
            elementType: 'geometry',
            stylers: [{ color: '#e4eee2' }],
        },

        // Roads
        {
            featureType: 'road',
            elementType: 'geometry',
            stylers: [{ color: '#ffffff' }],
        },
        {
            featureType: 'road',
            elementType: 'geometry.stroke',
            stylers: [{ color: '#e8e8e5' }],
        },

        // Labels
        {
            elementType: 'labels.text.fill',
            stylers: [{ color: '#777777' }],
        },
        {
            elementType: 'labels.text.stroke',
            stylers: [{ color: '#ffffff' }],
        },
    ]

    return (
        <APIProvider apiKey={API_KEY}>
            <Map
                style={{ width: '100%', height: '400px' }}
                defaultCenter={{ lat: 32.0853, lng: 34.7818 }}
                defaultZoom={12}
                styles={mapStyles}
            />
        </APIProvider>
    )
}
