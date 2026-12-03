
import { useEffect, useState } from 'react'
import Header from './components/Header'
import Welcome from './components/Welcome'
import CourseCard from './components/CourseCard'
import UnitsList from './components/UnitsList'
import Login from './components/Login'
import TeacherDashboard from './pages/Teacher/TeacherDashboard'
import StudentDashboard from './pages/Student/StudentDashboard'
import './App.css'

function App() {
  const [course, setCourse] = useState(null)
  const [units, setUnits] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [vista, setVista] = useState(() => {
    const sesionGuardada = localStorage.getItem('sesion')
    return sesionGuardada ? 'student' : 'student'
  })

  const [mostrarLogin, setMostrarLogin] = useState(false)

  const [token, setToken] = useState(() => {
    const sesionGuardada = localStorage.getItem('sesion')

    if (!sesionGuardada) return null

    try {
      return JSON.parse(sesionGuardada).token || null
    } catch {
      localStorage.removeItem('sesion')
      return null
    }
  })

  const [usuario, setUsuario] = useState(() => {
    const sesionGuardada = localStorage.getItem('sesion')

    if (!sesionGuardada) return null

    try {
      return JSON.parse(sesionGuardada).usuario || null
    } catch {
      localStorage.removeItem('sesion')
      return null
    }
  })

  useEffect(() => {
    async function verificarSesion() {
      if (!token) return

      try {
        const response = await fetch('http://127.0.0.1:8000/auth/me', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        if (!response.ok) {
          throw new Error('Sesión no válida')
        }

        const data = await response.json()

        setUsuario(data)
        setVista(
          ['teacher', 'admin'].includes(data.role)
            ? 'teacher'
            : 'student'
        )

        localStorage.setItem(
          'sesion',
          JSON.stringify({
            token,
            usuario: data
          })
        )

      } catch {
        localStorage.removeItem('sesion')
        setToken(null)
        setUsuario(null)
        setVista('student')
      }
    }

    verificarSesion()
  }, [])

  useEffect(() => {
    async function obtenerCursoPublico() {
      try {
        setLoading(true)
        setError(null)

        const response = await fetch('http://127.0.0.1:8000/courses/')

        if (!response.ok) {
          throw new Error('No se pudieron obtener los cursos')
        }

        const data = await response.json()
        const selectedCourse = data[0]

        if (!selectedCourse) {
          setCourse(null)
          setUnits([])
          return
        }

        setCourse(selectedCourse)

        const unitsResponse = await fetch(
          `http://127.0.0.1:8000/units/course/${selectedCourse.id_course}`
        )

        if (!unitsResponse.ok) {
          throw new Error('No se pudieron obtener las unidades')
        }

        const unitsData = await unitsResponse.json()
        setUnits(unitsData)

      } catch (error) {
        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    obtenerCursoPublico()
  }, [])

  async function iniciarSesion(accessToken) {
    const response = await fetch('http://127.0.0.1:8000/auth/me', {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    })

    if (!response.ok) {
      throw new Error('No se pudieron verificar los datos del usuario')
    }

    const data = await response.json()

    if (!['teacher', 'admin', 'student'].includes(data.role)) {
      throw new Error('El tipo de cuenta no tiene permisos de acceso')
    }

    setToken(accessToken)
    setUsuario(data)

    localStorage.setItem(
      'sesion',
      JSON.stringify({
        token: accessToken,
        usuario: data
      })
    )

    setMostrarLogin(false)

    if (['teacher', 'admin'].includes(data.role)) {
      setVista('teacher')
    } else {
      setVista('student')
    }
  }

  function cerrarSesion() {
    localStorage.removeItem('sesion')
    setToken(null)
    setUsuario(null)
    setVista('student')
    setMostrarLogin(false)
  }

  function abrirPanelProfesor() {
    if (token && usuario && ['teacher', 'admin'].includes(usuario.role)) {
      setVista('teacher')
    } else {
      setMostrarLogin(true)
    }
  }

  return (
    <div className="app">
      <Header
        onCambiarVista={setVista}
        onAbrirLogin={abrirPanelProfesor}
        onCerrarSesion={cerrarSesion}
        usuario={usuario}
      />

      {mostrarLogin ? (
        <Login
          onLogin={iniciarSesion}
          onVolver={() => setMostrarLogin(false)}
        />
      ) : vista === 'teacher' && token && usuario &&
        ['teacher', 'admin'].includes(usuario.role) ? (
        <TeacherDashboard
          usuario={usuario}
          token={token}
        />
      ) : vista === 'student' && token && usuario &&
        usuario.role === 'student' ? (
        <StudentDashboard
          usuario={usuario}
          token={token}
        />
      ) : (
        <main className="main">
          <Welcome />

          {loading && <p>Cargando contenido...</p>}

          {error && <p>{error}</p>}

          {course && <CourseCard course={course} />}

          {!loading && !error && course && (
            <UnitsList units={units} />
          )}
        </main>
      )}
    </div>
  )
}

export default App
