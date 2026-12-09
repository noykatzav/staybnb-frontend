import { useEffect } from 'react'

export function useScrollToTop(stayId) {
    useEffect(() => {
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: 'instant',
        })
    }, [stayId])
}