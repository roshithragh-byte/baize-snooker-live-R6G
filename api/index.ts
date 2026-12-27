import { createApp } from '../server/index.js'
import { SnookerService } from '../server/snookerClient.js'

const app = createApp(new SnookerService(), { serveStatic: false })

export default app
