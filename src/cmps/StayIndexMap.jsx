import { StayMap } from './StayMap'

export function StayIndexMap( { stays, destination, mapView, filterBy, filterWithDefaultDates, onMapBoundsChange } ) {
    return (
        <div className="stay-index-map">
            <StayMap 
                stays={stays} 
                destination={destination}
                mapView={mapView}
                filterBy={filterBy}
                filterWithDefaultDates={filterWithDefaultDates}
                onBoundsChange={onMapBoundsChange} />
        </div>
    )
}