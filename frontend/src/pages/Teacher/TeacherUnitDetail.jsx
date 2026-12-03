
import { useEffect, useState } from 'react'
import TeacherLessonDetail from './TeacherLessonDetail'
import './TeacherUnitDetail.css'

function TeacherUnitDetail({ unit, token, onVolver }) {
  const [lessons, setLessons] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [mensaje, setMensaje] = useState('')
  const [lessonSelected, setLessonSelected] = useState(null)

  const [newLessonTitle, setNewLessonTitle] = useState('')
  const [creating, setCreating] = useState(false)
  const [reordering, setReordering] = useState(false)

  const [lessonToDelete, setLessonToDelete] = useState(null)
  const [deletingLesson, setDeletingLesson] = useState(false)

  async function obtenerLecciones() {
    try {
      setError(null)

      const response = await fetch(
        `http://127.0.0.1:8000/lessons/unit/${unit.id_unit}/manage`,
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

  useEffect(() => {
    obtenerLecciones()
  }, [unit.id_unit, token])

  async function crearLeccion(event) {
    event.preventDefault()

    const title = newLessonTitle.trim()

    if (!title) {
      setError('Escribe el título de la lección')
      return
    }

    try {
      setCreating(true)
      setError(null)
      setMensaje('')

      const response = await fetch(
        `http://127.0.0.1:8000/lessons/unit/${unit.id_unit}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            title,
            status: 'draft'
          })
        }
      )

      if (!response.ok) {
        throw new Error('No se pudo crear la lección')
      }

      setNewLessonTitle('')
      setMensaje('Lección creada correctamente')

      await obtenerLecciones()

    } catch (error) {
      setError(error.message)
    } finally {
      setCreating(false)
    }
  }

  async function moverLeccion(index, direction) {
    const newLessons = [...lessons]
    const newIndex = index + direction

    if (newIndex < 0 || newIndex >= newLessons.length) {
      return
    }

    const temporary = newLessons[index]
    newLessons[index] = newLessons[newIndex]
    newLessons[newIndex] = temporary

    const lessonIds = newLessons.map(lesson => lesson.id_lesson)

    try {
      setReordering(true)
      setError(null)
      setMensaje('')

      const response = await fetch(
        `http://127.0.0.1:8000/lessons/unit/${unit.id_unit}/reorder`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            lesson_ids: lessonIds
          })
        }
      )

      if (!response.ok) {
        throw new Error('No se pudo cambiar el orden de las lecciones')
      }

      await obtenerLecciones()
      setMensaje('Orden de las lecciones actualizado')

    } catch (error) {
      setError(error.message)
    } finally {
      setReordering(false)
    }
  }

  async function eliminarLeccion(lesson) {
    try {
      setDeletingLesson(true)
      setError(null)
      setMensaje('')

      const response = await fetch(
        `http://127.0.0.1:8000/lessons/${lesson.id_lesson}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail || 'No se pudo eliminar la lección'
        )
      }

      setLessonToDelete(null)

      await obtenerLecciones()

      setMensaje(data.mensaje || 'Lección eliminada correctamente')

    } catch (error) {
      setError(error.message)
    } finally {
      setDeletingLesson(false)
    }
  }

  if (lessonSelected) {
    return (
      <TeacherLessonDetail
        lesson={lessonSelected}
        token={token}
        onVolver={async () => {
          setLessonSelected(null)
          await obtenerLecciones()
        }}
      />
    )
  }

  return (
    <section className="teacher-unit-detail">

      <button type="button" onClick={onVolver}>
        ← Volver al curso
      </button>

      <div className="teacher-section-heading">
        <h2>Unidad {unit.position}: {unit.title}</h2>
        <p>{unit.description}</p>
      </div>

      <div className="lesson-create-section">
        <h3>Crear una lección</h3>

        <form onSubmit={crearLeccion}>
          <input
            type="text"
            value={newLessonTitle}
            onChange={event => setNewLessonTitle(event.target.value)}
            placeholder="Título de la nueva lección"
            maxLength={150}
            required
          />

          <button type="submit" disabled={creating || deletingLesson}>
            {creating ? 'Creando...' : 'Crear lección'}
          </button>
        </form>
      </div>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {mensaje && <p style={{ color: 'green' }}>{mensaje}</p>}

      <h3>Lecciones de la unidad</h3>

      {loading && <p>Cargando lecciones...</p>}

      {!loading && !error && lessons.length === 0 && (
        <p>Esta unidad todavía no tiene lecciones.</p>
      )}

      {!loading && lessons.map((lesson, index) => (
        <article
          key={lesson.id_lesson}
          className="teacher-lesson-card"
        >
          <div>
            <h4>
              Lección {lesson.position}: {lesson.title}
            </h4>

            <span className={`lesson-list-status ${lesson.status}`}>
              {lesson.status === 'published' ? 'Publicado' : 'Borrador'}
            </span>
          </div>

          {lessonToDelete === lesson.id_lesson ? (
            <div className="lesson-delete-confirmation">

              <div className="lesson-delete-content">
                <h4>¿Eliminar esta lección?</h4>

                <p>
                  Estás a punto de eliminar
                  <strong> {lesson.title}</strong>.
                  También se eliminarán sus recursos, ejercicios,
                  intentos individuales y registros de progreso.
                </p>

                <p>
                  Si sus ejercicios están asociados a evaluaciones,
                  el sistema impedirá la eliminación.
                </p>

                <div className="lesson-delete-actions">
                  <button
                    type="button"
                    disabled={deletingLesson}
                    onClick={() => setLessonToDelete(null)}
                  >
                    Cancelar
                  </button>

                  <button
                    type="button"
                    disabled={deletingLesson}
                    onClick={() => eliminarLeccion(lesson)}
                  >
                    {deletingLesson ? 'Eliminando...' : 'Sí, eliminar lección'}
                  </button>
                </div>
              </div>

            </div>
          ) : (
            <div className="teacher-lesson-actions">
              <button
                type="button"
                disabled={deletingLesson}
                onClick={() => setLessonSelected(lesson)}
              >
                Editar contenido
              </button>

              <button
                type="button"
                disabled={
                  index === 0 ||
                  reordering ||
                  deletingLesson
                }
                onClick={() => moverLeccion(index, -1)}
              >
                ↑ Subir
              </button>

              <button
                type="button"
                disabled={
                  index === lessons.length - 1 ||
                  reordering ||
                  deletingLesson
                }
                onClick={() => moverLeccion(index, 1)}
              >
                ↓ Bajar
              </button>

              <button
                type="button"
                disabled={reordering || deletingLesson}
                onClick={() => {
                  setError(null)
                  setMensaje('')
                  setLessonToDelete(lesson.id_lesson)
                }}
              >
                Eliminar
              </button>
            </div>
          )}
        </article>
      ))}

    </section>
  )
}

export default TeacherUnitDetail
