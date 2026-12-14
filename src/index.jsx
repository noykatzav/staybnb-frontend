import ReactDOM from 'react-dom/client'

import { BrowserRouter as Router } from 'react-router-dom'
import { Provider } from 'react-redux'

import { store } from './store/store'
import { userService } from './services/user'
import { login } from './store/actions/user.actions'
import { RootCmp } from './RootCmp'

import './assets/styles/main.css'

async function startApp() {
    if (import.meta.env.DEV && import.meta.env.VITE_LOCAL !== 'true' && !userService.getLoggedinUser()) {
        try {
            await login({ username: 'lucas.weber.103@staybnb-demo.test', password: 'DemoOnly!Lucas103' })
        } catch (err) {
            console.error('Could not sign in as the demo user', err)
        }
    }

    const root = ReactDOM.createRoot(document.getElementById('root'))
    root.render(
        <Provider store={store}>
            <Router>
                <RootCmp />
            </Router>
        </Provider>
    )
}

startApp()
