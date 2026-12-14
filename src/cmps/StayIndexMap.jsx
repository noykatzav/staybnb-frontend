import { StayMap } from './StayMap'

export function StayIndexMap( { stays, destination, mapView, onMapBoundsChange } ) {
    return (
        <div className="stay-index-map">
            <StayMap 
                stays={stays} 
                destination={destination}
                mapView={mapView}
                onBoundsChange={onMapBoundsChange} />
        </div>
    )
}