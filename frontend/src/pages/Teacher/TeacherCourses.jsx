
import { useEffect, useState } from 'react'
import './TeacherCourses.css'

function TeacherCourses({ token, onSeleccionarCurso }) {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)
  const [processingCourse, setProcessingCourse] = useState(null)

  useEffect(() => {
    async function obtenerCursos() {
      try {
        setLoading(true)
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
        setLoading(false)
      }
    }

    obtenerCursos()
  }, [token])

  async function crearCurso(event) {
    event.preventDefault()

    if (!title.trim()) {
      setError('El nombre del curso es obligatorio')
      return
    }

    try {
      setSaving(true)
      setError(null)
      setMessage(null)

      const response = await fetch(
        'http://127.0.0.1:8000/courses/',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            title: title.trim(),
            description: description.trim() || null
          })
        }
      )

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.detail || 'No se pudo crear el curso')
      }

      const nuevoCurso = await response.json()

      setCourses(previous => [...previous, nuevoCurso])
      setTitle('')
      setDescription('')
      setMostrarFormulario(false)

      setMessage('Curso creado correctamente. Se guardó como borrador.')

    } catch (error) {
      setError(error.message)
    } finally {
      setSaving(false)
    }
  }

  async function publicarCurso(course) {
    const confirmar = window.confirm(
      `¿Deseas publicar el curso "${course.title}"?\n\nUna vez publicado, estará disponible para los estudiantes.`
    )

    if (!confirmar) return

    await ejecutarAccion(
      course,
      'publish',
      'Curso publicado correctamente. Ahora está disponible para los estudiantes.'
    )
  }

  async function archivarCurso(course) {
    const confirmar = window.confirm(
      `¿Deseas archivar el curso "${course.title}"? Podrás restaurarlo posteriormente.`
    )

    if (!confirmar) return

    await ejecutarAccion(
      course,
      'archive',
      'Curso archivado correctamente.'
    )
  }

  async function restaurarCurso(course) {
    await ejecutarAccion(
      course,
      'restore',
      'Curso restaurado correctamente como borrador.'
    )
  }

  async function eliminarCurso(course) {
    const confirmar = window.confirm(
      `¿ESTÁS SEGURO?\n\nSe eliminará definitivamente el curso "${course.title}", incluyendo sus unidades, lecciones, recursos, ejercicios, evaluaciones, inscripciones y registros de progreso e intentos.\n\nEsta acción NO se puede deshacer.`
    )

    if (!confirmar) return

    const segundaConfirmacion = window.confirm(
      `Confirma una vez más que deseas eliminar definitivamente "${course.title}".`
    )

    if (!segundaConfirmacion) return

    await ejecutarAccion(
      course,
      'delete',
      'El curso se eliminó definitivamente.'
    )
  }

  async function ejecutarAccion(course, action, successMessage) {
    try {
      setProcessingCourse(course.id_course)
      setError(null)
      setMessage(null)

      const response = await fetch(
        `http://127.0.0.1:8000/courses/${course.id_course}${action === 'delete' ? '' : `/${action}`}`,
        {
          method: action === 'delete' ? 'DELETE' : 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!response.ok) {
        let data = {}

        try {
          data = await response.json()
        } catch {
          // La respuesta no contiene JSON
        }

        throw new Error(data.detail || 'No se pudo completar la operación')
      }

      if (action === 'delete') {
        setCourses(previous =>
          previous.filter(item => item.id_course !== course.id_course)
        )
      } else {
        const cursoActualizado = await response.json()

        setCourses(previous =>
          previous.map(item =>
            item.id_course === course.id_course
              ? cursoActualizado
              : item
          )
        )
      }

      setMessage(successMessage)

    } catch (error) {
      setError(error.message)
    } finally {
      setProcessingCourse(null)
    }
  }

  const cursosActivos = courses.filter(
    course => course.status !== 'archived'
  )

  const cursosArchivados = courses.filter(
    course => course.status === 'archived'
  )

  function renderCourseCard(course) {
    const processing = processingCourse === course.id_course

    const statusLabel = {
      published: 'Publicado',
      draft: 'Borrador',
      archived: 'Archivado'
    }

    return (
      <article
        className={`teacher-course-card ${course.status === 'archived' ? 'archived' : ''}`}
        key={course.id_course}
      >
        <div className="teacher-course-card-top">
          <span className="teacher-course-label">
            CURSO
          </span>

          <span className={`teacher-course-status ${course.status}`}>
            <span className="status-indicator"></span>
            {statusLabel[course.status] || course.status}
          </span>
        </div>

        <div className="teacher-course-card-body">
          <h3>{course.title}</h3>

          <p>
            {course.description || 'Este curso todavía no tiene una descripción.'}
          </p>
        </div>

        <div className="teacher-course-card-footer">
          <button
            type="button"
            className="teacher-course-manage-button"
            onClick={() => onSeleccionarCurso(course)}
            disabled={processing}
          >
            Administrar curso
            <span>→</span>
          </button>

          <div className="teacher-course-management-actions">

            {course.status === 'draft' && (
              <button
                type="button"
                className="teacher-course-publish-button"
                onClick={() => publicarCurso(course)}
                disabled={processing}
              >
                {processing ? 'Procesando...' : 'Publicar curso'}
              </button>
            )}

            {course.status !== 'archived' ? (
              <button
                type="button"
                className="teacher-course-archive-button"
                onClick={() => archivarCurso(course)}
                disabled={processing}
              >
                {processing ? 'Procesando...' : 'Archivar'}
              </button>
            ) : (
              <button
                type="button"
                className="teacher-course-restore-button"
                onClick={() => restaurarCurso(course)}
                disabled={processing}
              >
                {processing ? 'Procesando...' : 'Restaurar'}
              </button>
            )}

            <button
              type="button"
              className="teacher-course-delete-button"
              onClick={() => eliminarCurso(course)}
              disabled={processing}
            >
              Eliminar
            </button>

          </div>
        </div>
      </article>
    )
  }

  return (
    <section className="teacher-courses">

      <div className="teacher-courses-header">
        <div>
          <span className="teacher-courses-eyebrow">
            GESTIÓN ACADÉMICA
          </span>

          <h2>Mis cursos</h2>

          <p>
            Organiza tus cursos y administra sus contenidos educativos.
          </p>
        </div>

        <button
          type="button"
          className="teacher-create-course-button"
          onClick={() => {
            setMostrarFormulario(!mostrarFormulario)
            setError(null)
            setMessage(null)
          }}
        >
          <span>{mostrarFormulario ? '×' : '+'}</span>
          {mostrarFormulario ? 'Cancelar' : 'Crear curso'}
        </button>
      </div>

      <div className="teacher-course-summary">
        <div>
          <span className="course-summary-icon">▤</span>
          <div>
            <strong>{cursosActivos.length}</strong>
            <span>Cursos activos</span>
          </div>
        </div>

        <div>
          <span className="course-summary-icon archived-icon">▣</span>
          <div>
            <strong>{cursosArchivados.length}</strong>
            <span>Cursos archivados</span>
          </div>
        </div>
      </div>

      {mostrarFormulario && (
        <form
          className="teacher-create-course-form"
          onSubmit={crearCurso}
        >
          <div className="teacher-create-form-heading">
            <span className="create-form-icon">＋</span>
            <div>
              <h3>Crear nuevo curso</h3>
              <p>
                Registra un curso para comenzar a organizar su contenido.
              </p>
            </div>
          </div>

          <div className="teacher-course-field">
            <label htmlFor="course-title">
              Nombre del curso
            </label>

            <input
              id="course-title"
              type="text"
              value={title}
              onChange={event => setTitle(event.target.value)}
              placeholder="Ej. Fundamentos de Programación"
              maxLength={150}
              required
            />
          </div>

          <div className="teacher-course-field">
            <label htmlFor="course-description">
              Descripción
            </label>

            <textarea
              id="course-description"
              value={description}
              onChange={event => setDescription(event.target.value)}
              placeholder="Describe los objetivos y contenidos del curso..."
              rows={4}
            />
          </div>

          <p className="teacher-course-draft-notice">
            <span>ⓘ</span>
            El curso se creará como borrador. Podrás publicarlo cuando esté preparado.
          </p>

          <div className="teacher-create-course-actions">
            <button
              type="button"
              onClick={() => setMostrarFormulario(false)}
              disabled={saving}
            >
              Cancelar
            </button>

            <button type="submit" disabled={saving}>
              {saving ? 'Creando curso...' : 'Crear curso'}
            </button>
          </div>
        </form>
      )}

      {message && (
        <p role="status" className="teacher-course-success">
          {message}
        </p>
      )}

      {error && (
        <p role="alert" className="teacher-course-error">
          {error}
        </p>
      )}

      {loading && (
        <p className="teacher-courses-loading">Cargando cursos...</p>
      )}

      {!loading && courses.length === 0 && !error && (
        <div className="teacher-courses-empty">
          <span>▤</span>
          <h3>Aún no tienes cursos</h3>
          <p>
            Crea tu primer curso para comenzar a organizar tus materiales educativos.
          </p>
          <button
            type="button"
            onClick={() => setMostrarFormulario(true)}
          >
            Crear mi primer curso
          </button>
        </div>
      )}

      {!loading && cursosActivos.length > 0 && (
        <div className="teacher-course-group">
          <div className="teacher-course-group-heading">
            <div>
              <h3>Cursos activos</h3>
              <p>Cursos disponibles para administrar.</p>
            </div>
            <span>{cursosActivos.length}</span>
          </div>

          <div className="teacher-course-grid">
            {cursosActivos.map(renderCourseCard)}
          </div>
        </div>
      )}

      {!loading && cursosArchivados.length > 0 && (
        <div className="teacher-course-group teacher-archived-courses">
          <div className="teacher-course-group-heading">
            <div>
              <h3>Cursos archivados</h3>
              <p>Cursos que puedes restaurar o eliminar.</p>
            </div>
            <span>{cursosArchivados.length}</span>
          </div>

          <div className="teacher-course-grid">
            {cursosArchivados.map(renderCourseCard)}
          </div>
        </div>
      )}

    </section>
  )
}

export default TeacherCourses
