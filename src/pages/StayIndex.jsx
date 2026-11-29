import { useMemo, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useLocation } from 'react-router-dom'

import { loadStays, updateStay, removeStay } from '../store/actions/stay.actions'

import { showSuccessMsg, showErrorMsg } from '../services/event-bus.service'
import { getFilterFromSearchParams } from '../services/stay/stay-search.service'

import { StayList } from '../cmps/StayList'

export function StayIndex() {

    const { search: queryString } = useLocation()
    const filterBy = useMemo(() => getFilterFromSearchParams(new URLSearchParams(queryString)), [queryString])
    const stays = useSelector(storeState => storeState.stayModule.stays)

    useEffect(() => {
        let isCurrentRequest = true
        loadStays(filterBy).catch(() => {
            if (isCurrentRequest) showErrorMsg('Cannot load stays')
        })
        return () => { isCurrentRequest = false }
    }, [filterBy])

    async function onRemoveStay(stayId) {
        try {
            await removeStay(stayId)
            showSuccessMsg('Stay removed')            
        } catch (err) {
            showErrorMsg('Cannot remove stay')
        }
    }

    async function onUpdateStay(stay) {
        const speed = +prompt('New speed?', stay.speed) || 0
        if(speed === 0 || speed === stay.speed) return

        const stayToSave = { ...stay, speed }
        try {
            const savedStay = await updateStay(stayToSave)
            showSuccessMsg(`Stay updated, new speed: ${savedStay.speed}`)
        } catch (err) {
            showErrorMsg('Cannot update stay')
        }        
    }

    return (
        <section className="stay-index">
            <StayList 
                stays={stays}
                filterBy={filterBy}
                onRemoveStay={onRemoveStay} 
                onUpdateStay={onUpdateStay}/>
        </section>
    )
}
