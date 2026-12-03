
import { useEffect, useState } from 'react'
import StudentLessonDetail from './StudentLessonDetail'
import '../Teacher/TeacherUnitDetail.css'

function StudentUnitDetail({ unit, token, onVolver }) {
  const [lessons, setLessons] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lessonSelected, setLessonSelected] = useState(null)

  useEffect(() => {
    async function obtenerLecciones() {
      try {
        setLoading(true)
        setError(null)

        const response = await fetch(
          `http://127.0.0.1:8000/lessons/unit/${unit.id_unit}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        if (!response.ok) {
          throw new Error('No se pudieron obtener las lecciones')
        }

        const data = await response.json()
        setLessons(data)

      } catch (error) {
        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    obtenerLecciones()
  }, [unit.id_unit, token])

  if (lessonSelected) {
    return (
      <StudentLessonDetail
        lesson={lessonSelected}
        token={token}
        onVolver={() => setLessonSelected(null)}
      />
    )
  }

  return (
    <section className="teacher-unit-detail">

      <button
        type="button"
        onClick={onVolver}
      >
        ← Volver al curso
      </button>

      <div className="teacher-section-heading">
        <span className="course-detail-eyebrow">
          CONTENIDO EDUCATIVO
        </span>

        <h2>
          Unidad {unit.position}: {unit.title}
        </h2>

        <p>
          {unit.description || 'Explora las lecciones de esta unidad.'}
        </p>
      </div>

      <section className="course-information-panel">
        <div className="course-information-heading">
          <div>
            <span className="course-panel-eyebrow">
              TU APRENDIZAJE
            </span>

            <h3>Lecciones de la unidad</h3>

            <p>
              Selecciona una lección para consultar su contenido.
            </p>
          </div>

          <div className="course-overview-item">
            <span className="overview-icon">▤</span>
            <div>
              <strong>{lessons.length}</strong>
              <span>Lecciones disponibles</span>
            </div>
          </div>
        </div>
      </section>

      {loading && (
        <p className="course-loading">
          Cargando lecciones...
        </p>
      )}

      {error && (
        <p className="course-feedback course-feedback-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && lessons.length === 0 && (
        <div className="course-empty-units">
          <span>▤</span>
          <h4>No hay lecciones disponibles</h4>
          <p>
            Esta unidad todavía no tiene lecciones publicadas.
            Vuelve más tarde para consultar el contenido.
          </p>
        </div>
      )}

      {!loading && !error && lessons.length > 0 && (
        <div className="course-units-list">
          {lessons.map(lesson => (
            <article
              key={lesson.id_lesson}
              className="course-unit-card"
            >
              <div className="course-unit-card-main">
                <div className="course-unit-number">
                  {String(lesson.position).padStart(2, '0')}
                </div>

                <div className="course-unit-information">
                  <span className="course-unit-label">
                    LECCIÓN {lesson.position}
                  </span>

                  <h4>{lesson.title}</h4>

                  <span className="course-unit-lessons">
                    <span>✓</span>
                    Publicada
                  </span>
                </div>
              </div>

              <div className="course-unit-card-footer">
                <div />

                <div className="course-unit-main-actions">
                  <button
                    type="button"
                    className="course-unit-open-button"
                    onClick={() => setLessonSelected(lesson)}
                  >
                    Comenzar lección
                    <span>→</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

    </section>
  )
}

export default StudentUnitDetail
