import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { loadStay } from '../store/actions/stay.actions'
import { showErrorMsg } from '../services/event-bus.service'

export function useStay(stayId) {
    const stay = useSelector(
        storeState => storeState.stayModule.stay
    )

    useEffect(() => {
        async function onLoadStay() {
            try {
                await loadStay(stayId)
            } catch (err) {
                showErrorMsg('Cannot load stay')
            }
        }

        onLoadStay()
    }, [stayId])

    return stay?._id === stayId ? stay : null
}