const { DEV, VITE_LOCAL } = import.meta.env

import { hostService as local } from './host.service.local'
import { hostService as remote } from './host.service.remote'

export const hostService = (VITE_LOCAL === 'true') ? local : remote

if (DEV) window.hostService = hostService
