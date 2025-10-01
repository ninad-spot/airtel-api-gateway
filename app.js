import express from 'express'
import cors from 'cors'
import dontenv from 'dotenv'
import airtelRoutes from './routes/airtel.route.js'

const app = express()
app.use(cors())
app.use(express.json())
dontenv.config()

app.use('/gateway/airtel', airtelRoutes)



app.listen(5020, () => console.log("server running"))
