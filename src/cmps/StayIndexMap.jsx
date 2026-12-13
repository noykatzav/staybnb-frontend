
import { StayMap } from './StayMap'

export function StayIndexMap( { stays, destination, onMapBoundsChange } ) {
    return (
        <div className="stay-index-map">
            <StayMap 
                stays={stays} 
                destination={destination}
                onBoundsChange={onMapBoundsChange} />
        </div>
    )
}