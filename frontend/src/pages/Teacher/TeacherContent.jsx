
import { useEffect, useState } from 'react'
import TeacherLessonDetail from './TeacherLessonDetail'
import './TeacherContent.css'

function TeacherContent({ token }) {
  const [courses, setCourses] = useState([])
  const [units, setUnits] = useState([])
  const [lessons, setLessons] = useState([])

  const [selectedCourse, setSelectedCourse] = useState('')
  const [selectedUnit, setSelectedUnit] = useState('')
  const [selectedLesson, setSelectedLesson] = useState(null)

  const [newLessonTitle, setNewLessonTitle] = useState('')

  const [loadingCourses, setLoadingCourses] = useState(true)
  const [loadingUnits, setLoadingUnits] = useState(false)
  const [loadingLessons, setLoadingLessons] = useState(false)
  const [creating, setCreating] = useState(false)

  const [error, setError] = useState(null)
  const [message, setMessage] = useState(null)

  // ==========================================
  // OBTENER CURSOS
  // ==========================================

  useEffect(() => {
    async function obtenerCursos() {
      try {
        setLoadingCourses(true)
        setError(null)

        const response = await fetch(
          'http://127.0.0.1:8000/courses/teacher/me',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        if (!response.ok) {
          throw new Error('No se pudieron obtener los cursos')
        }

        const data = await response.json()
        setCourses(data)

      } catch (error) {
        setError(error.message)
      } finally {
        setLoadingCourses(false)
      }
    }

    obtenerCursos()
  }, [token])

  // ==========================================
  // OBTENER UNIDADES
  // ==========================================

  useEffect(() => {
    if (!selectedCourse) {
      setUnits([])
      setSelectedUnit('')
      return
    }

    async function obtenerUnidades() {
      try {
        setLoadingUnits(true)
        setError(null)
        setUnits([])
        setSelectedUnit('')

        const response = await fetch(
          `http://127.0.0.1:8000/units/course/${selectedCourse}/manage`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        if (!response.ok) {
          throw new Error('No se pudieron obtener las unidades')
        }

        const data = await response.json()
        setUnits(data)

      } catch (error) {
        setError(error.message)
      } finally {
        setLoadingUnits(false)
      }
    }

    obtenerUnidades()
  }, [selectedCourse, token])

  // ==========================================
  // OBTENER LECCIONES
  // ==========================================

  useEffect(() => {
    if (!selectedUnit) {
      setLessons([])
      return
    }

    async function obtenerLecciones() {
      try {
        setLoadingLessons(true)
        setError(null)
        setLessons([])

        const response = await fetch(
          `http://127.0.0.1:8000/lessons/unit/${selectedUnit}/manage`,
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
        setLoadingLessons(false)
      }
    }

    obtenerLecciones()
  }, [selectedUnit, token])

  // ==========================================
  // CREAR LECCIÓN
  // ==========================================

  async function crearLeccion(event) {
    event.preventDefault()

    if (!newLessonTitle.trim()) {
      setError('Escribe el título de la lección')
      return
    }

    try {
      setCreating(true)
      setError(null)
      setMessage(null)

      const response = await fetch(
        `http://127.0.0.1:8000/lessons/unit/${selectedUnit}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            title: newLessonTitle.trim(),
            status: 'draft'
          })
        }
      )

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.detail || 'No se pudo crear la lección')
      }

      const nuevaLeccion = await response.json()

      setLessons(previous => [...previous, nuevaLeccion])
      setNewLessonTitle('')
      setMessage('Lección creada correctamente. Ya puedes elaborar su contenido.')

    } catch (error) {
      setError(error.message)
    } finally {
      setCreating(false)
    }
  }

  // ==========================================
  // VOLVER DESDE EL EDITOR
  // ==========================================

  if (selectedLesson) {
    return (
      <TeacherLessonDetail
        lesson={selectedLesson}
        token={token}
        onVolver={() => {
          setSelectedLesson(null)

          // Volver a consultar las lecciones
          // para actualizar sus estados y títulos.
          setSelectedUnit(previous => previous)
        }}
      />
    )
  }

  // ==========================================
  // INTERFAZ
  // ==========================================

  return (
    <section className="teacher-content-workspace">

      <div className="teacher-section-heading">
        <div>
          <span>ESPACIO DE TRABAJO</span>
          <h2>Crear contenido educativo</h2>
          <p>
            Selecciona un curso, una unidad y una lección
            para elaborar materiales educativos.
          </p>
        </div>
      </div>

      {error && (
        <p role="alert" className="teacher-course-error">
          {error}
        </p>
      )}

      {message && (
        <p role="status" className="teacher-course-success">
          {message}
        </p>
      )}

      {/* SELECCIÓN DE CURSO */}

      <div className="content-selection-card">
        <span className="content-step-number">01</span>

        <div className="content-selection-heading">
          <h3>Seleccionar curso</h3>
          <p>Elige el curso en el que deseas trabajar.</p>
        </div>

        {loadingCourses ? (
          <p>Cargando cursos...</p>
        ) : courses.length === 0 ? (
          <p>No tienes cursos asignados todavía.</p>
        ) : (
          <select
            value={selectedCourse}
            onChange={event => {
              setSelectedCourse(event.target.value)
              setSelectedUnit('')
              setMessage(null)
            }}
          >
            <option value="">Selecciona un curso</option>

            {courses
              .filter(course => course.status !== 'archived')
              .map(course => (
                <option
                  key={course.id_course}
                  value={course.id_course}
                >
                  {course.title}
                  {course.status === 'draft' ? ' (Borrador)' : ''}
                </option>
              ))}
          </select>
        )}
      </div>

      {/* SELECCIÓN DE UNIDAD */}

      {selectedCourse && (
        <div className="content-selection-card">
          <span className="content-step-number">02</span>

          <div className="content-selection-heading">
            <h3>Seleccionar unidad</h3>
            <p>Elige la unidad donde elaborarás el contenido.</p>
          </div>

          {loadingUnits ? (
            <p>Cargando unidades...</p>
          ) : units.length === 0 ? (
            <p>Este curso todavía no tiene unidades.</p>
          ) : (
            <select
              value={selectedUnit}
              onChange={event => {
                setSelectedUnit(event.target.value)
                setMessage(null)
              }}
            >
              <option value="">Selecciona una unidad</option>

              {units.map(unit => (
                <option
                  key={unit.id_unit}
                  value={unit.id_unit}
                >
                  Unidad {unit.position}: {unit.title}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* SELECCIÓN Y CREACIÓN DE LECCIONES */}

      {selectedUnit && (
        <div className="content-selection-card">
          <span className="content-step-number">03</span>

          <div className="content-selection-heading">
            <h3>Lecciones</h3>
            <p>
              Selecciona una lección existente o crea una nueva.
            </p>
          </div>

          <form
            className="content-create-lesson-form"
            onSubmit={crearLeccion}
          >
            <input
              type="text"
              value={newLessonTitle}
              onChange={event => setNewLessonTitle(event.target.value)}
              placeholder="Nombre de la nueva lección"
              maxLength={150}
              required
            />

            <button
              type="submit"
              disabled={creating}
            >
              {creating ? 'Creando...' : '+ Crear lección'}
            </button>
          </form>

          {loadingLessons && <p>Cargando lecciones...</p>}

          {!loadingLessons && lessons.length === 0 && (
            <p>Esta unidad todavía no tiene lecciones.</p>
          )}

          {!loadingLessons && lessons.length > 0 && (
            <div className="content-lesson-list">
              {lessons.map(lesson => (
                <article
                  className="content-lesson-item"
                  key={lesson.id_lesson}
                >
                  <div>
                    <strong>
                      Lección {lesson.position}: {lesson.title}
                    </strong>

                    <span className={`lesson-list-status ${lesson.status}`}>
                      {lesson.status === 'published'
                        ? 'Publicado'
                        : 'Borrador'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedLesson(lesson)}
                  >
                    Elaborar contenido →
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

    </section>
  )
}

export default TeacherContent
