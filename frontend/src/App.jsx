import { useState } from 'react'
import {Routes,Route} from 'react-router-dom'
import Loby from './screens/Loby.jsx'
import Room from './screens/Room.jsx'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
    <Routes>
      <Route path="/" element={<Loby></Loby>}/>
      <Route path="/room/:roomId" element={<Room></Room>}/>
    </Routes>

      
    </>
  )
}

export default App
