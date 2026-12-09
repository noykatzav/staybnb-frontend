import { useEffect, useRef, useState } from 'react'

import { eventBus, SHOW_MSG, showSuccessMsg } from '../services/event-bus.service'
import { socketService, SOCKET_EVENT_REVIEW_ABOUT_YOU } from '../services/socket.service'

export function UserMsg() {
    const [msg, setMsg] = useState(null)
    const timeoutIdRef = useRef(null)

    useEffect(() => {
        function onShowMsg(nextMsg) {
            clearTimeout(timeoutIdRef.current)
            setMsg(nextMsg)
            timeoutIdRef.current = setTimeout(() => setMsg(null), 3000)
        }

        function onReviewAboutYou(review) {
            showSuccessMsg(`New review about me ${review.txt}`)
        }

        const unsubscribe = eventBus.on(SHOW_MSG, onShowMsg)
        socketService.on(SOCKET_EVENT_REVIEW_ABOUT_YOU, onReviewAboutYou)

        return () => {
            clearTimeout(timeoutIdRef.current)
            unsubscribe()
            socketService.off(SOCKET_EVENT_REVIEW_ABOUT_YOU, onReviewAboutYou)
        }
    }, [])

    function onCloseMsg() {
        clearTimeout(timeoutIdRef.current)
        setMsg(null)
    }

    return (
        <section className={`user-msg ${msg?.type || ''}${msg ? ' visible' : ''}`}>
            <button onClick={onCloseMsg}>x</button>
            {msg?.txt}
        </section>
    )
}
