
import { useEffect, useState } from 'react'
import CourseCard from '../../components/CourseCard'

function StudentCourses({ token, onSeleccionarCurso }) {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function obtenerCursos() {
      try {
        setLoading(true)
        setError(null)

        const response = await fetch(
          'http://127.0.0.1:8000/enrollments/me',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(
            data.detail || 'No se pudieron obtener tus cursos'
          )
        }

        setCourses(data)

      } catch (error) {
        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    if (token) {
      obtenerCursos()
    }
  }, [token])

  if (loading) {
    return <p>Cargando tus cursos...</p>
  }

  if (error) {
    return <p>{error}</p>
  }

  return (
    <section className="student-courses">

      <div className="teacher-section-heading">
        <div>
          <h2>Mis cursos</h2>
          <p>
            Aquí encontrarás los cursos en los que estás inscrito.
          </p>
        </div>
      </div>

      {courses.length === 0 ? (
        <div className="teacher-quick-actions">
          <h2>Aún no tienes cursos inscritos</h2>
          <p>
            Explora los cursos disponibles para comenzar a aprender.
          </p>
        </div>
      ) : (
        <div className="student-course-list">
          {courses.map(course => (
            <CourseCard
              key={course.id_course}
              course={course}
              progress={0}
              onContinuar={() => onSeleccionarCurso(course)}
            />
          ))}
        </div>
      )}

    </section>
  )
}

export default StudentCourses
