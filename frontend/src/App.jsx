


import Header from './components/Header'
import Welcome from './components/Welcome'
import CourseCard from './components/CourseCard'
import UnitsList from './components/UnitsList'
import './App.css'

function App() {
  return (
    <div className="app">

      <Header />

      <main className="main">

        <Welcome />

        <CourseCard />

        {/* Unidades del curso */}
        <UnitsList />

      </main>

    </div>
  )
}

export default App
