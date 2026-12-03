
import { useEffect, useState } from 'react'
import StudentUnitDetail from './StudentUnitDetail'
import '../../pages/Teacher/TeacherCourseDetail.css'

function StudentCourseDetail({ course, token, onVolver }) {
  const [units, setUnits] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [unitSelected, setUnitSelected] = useState(null)

  useEffect(() => {
    async function obtenerUnidades() {
      try {
        setLoading(true)
        setError(null)

        const response = await fetch(
          `http://127.0.0.1:8000/units/course/${course.id_course}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        if (!response.ok) {
          throw new Error('No se pudieron obtener las unidades del curso')
        }

        const data = await response.json()
        setUnits(data)

      } catch (error) {
        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    obtenerUnidades()
  }, [course.id_course, token])

  if (unitSelected) {
    return (
      <StudentUnitDetail
        unit={unitSelected}
        token={token}
        onVolver={() => setUnitSelected(null)}
      />
    )
  }

  return (
    <section className="teacher-course-detail">

      <button
        type="button"
        className="course-back-button"
        onClick={onVolver}
      >
        <span>←</span>
        Volver a mis cursos
      </button>

      <header className="course-detail-header">
        <div className="course-detail-header-content">
          <span className="course-detail-eyebrow">
            MI APRENDIZAJE
          </span>

          <h2>{course.title}</h2>

          <p>
            {course.description ||
              'Explora las unidades y comienza a desarrollar tus conocimientos.'}
          </p>
        </div>

        <div className="course-detail-header-icon">
          <span>▤</span>
        </div>
      </header>

      <div className="course-detail-overview">
        <div className="course-overview-item">
          <span className="overview-icon">▦</span>
          <div>
            <strong>{units.length}</strong>
            <span>Unidades</span>
          </div>
        </div>

        <div className="course-overview-item">
          <span className="overview-icon">▤</span>
          <div>
            <strong>
              {units.reduce(
                (total, unit) => total + (unit.total_lessons || 0),
                0
              )}
            </strong>
            <span>Lecciones</span>
          </div>
        </div>
      </div>

      <section className="course-information-panel">
        <div className="course-information-heading">
          <div>
            <span className="course-panel-eyebrow">
              INFORMACIÓN
            </span>

            <h3>Acerca de este curso</h3>

            <p>
              Consulta la estructura y el contenido disponible.
            </p>
          </div>
        </div>

        <div className="course-information-content">
          <div>
            <span>Nombre del curso</span>
            <strong>{course.title}</strong>
          </div>

          <div>
            <span>Descripción</span>
            <p>
              {course.description || 'Sin descripción registrada.'}
            </p>
          </div>
        </div>
      </section>

      <section className="course-units-section">
        <div className="course-units-header">
          <div>
            <span className="course-panel-eyebrow">
              CONTENIDO EDUCATIVO
            </span>

            <h3>Contenido del curso</h3>

            <p>
              Selecciona una unidad para consultar sus lecciones.
            </p>
          </div>
        </div>

        {loading && (
          <p className="course-loading">
            Cargando unidades...
          </p>
        )}

        {error && (
          <p className="course-feedback course-feedback-error" role="alert">
            {error}
          </p>
        )}

        {!loading && !error && units.length === 0 && (
          <div className="course-empty-units">
            <span>▦</span>
            <h4>Contenido en preparación</h4>
            <p>
              Este curso todavía no tiene unidades disponibles.
              Vuelve más tarde para consultar el contenido.
            </p>
          </div>
        )}

        {!loading && !error && units.length > 0 && (
          <div className="course-units-list">
            {units.map(unit => (
              <article
                className="course-unit-card"
                key={unit.id_unit}
              >
                <div className="course-unit-card-main">
                  <div className="course-unit-number">
                    {String(unit.position).padStart(2, '0')}
                  </div>

                  <div className="course-unit-information">
                    <span className="course-unit-label">
                      UNIDAD {unit.position}
                    </span>

                    <h4>{unit.title}</h4>

                    <p>
                      {unit.description ||
                        'Explora los temas que conforman esta unidad.'}
                    </p>

                    <span className="course-unit-lessons">
                      <span>▤</span>
                      {unit.total_lessons ?? 0} lecciones
                    </span>
                  </div>
                </div>

                <div className="course-unit-card-footer">
                  <div />

                  <div className="course-unit-main-actions">
                    <button
                      type="button"
                      className="course-unit-open-button"
                      onClick={() => setUnitSelected(unit)}
                    >
                      Explorar unidad
                      <span>→</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

    </section>
  )
}

export default StudentCourseDetail
