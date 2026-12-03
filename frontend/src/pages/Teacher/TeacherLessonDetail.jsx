
import { useEffect, useState } from 'react'
import LessonEditor from '../../components/LessonEditor'
import './TeacherLessonDetail.css'

function TeacherLessonDetail({ lesson, token, onVolver }) {
  const [lessonContent, setLessonContent] = useState(null)
  const [title, setTitle] = useState(lesson.title)
  const [editorContent, setEditorContent] = useState(null)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [error, setError] = useState(null)
  const [message, setMessage] = useState(null)

  // Cargar contenido de la lección
  useEffect(() => {
    async function obtenerContenido() {
      try {
        setLoading(true)
        setError(null)

        const response = await fetch(
          `http://127.0.0.1:8000/lessons/${lesson.id_lesson}/manage`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        if (!response.ok) {
          throw new Error(
            'No se pudo obtener el contenido de la lección'
          )
        }

        const data = await response.json()

        setLessonContent(data)
        setTitle(data.title)

        let documento

        if (
          data.content_json &&
          data.content_json.type === 'doc'
        ) {
          documento = data.content_json
        } else if (data.content) {
          documento = {
            type: 'doc',
            content: data.content.split('\n').map(linea => {
              if (linea.trim() === '') {
                return {
                  type: 'paragraph'
                }
              }

              return {
                type: 'paragraph',
                content: [
                  {
                    type: 'text',
                    text: linea
                  }
                ]
              }
            })
          }
        } else {
          documento = {
            type: 'doc',
            content: [
              {
                type: 'paragraph'
              }
            ]
          }
        }

        setEditorContent({
          json: documento,
          html: '',
          text: data.content || ''
        })

      } catch (error) {
        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    obtenerContenido()
  }, [lesson.id_lesson, token])

  // Guardar o publicar la lección
  async function guardarLeccion(status) {
    if (!title.trim()) {
      setError('El título de la lección no puede estar vacío')
      return
    }

    if (!editorContent || !editorContent.json) {
      setError('El editor todavía no está preparado')
      return
    }

    try {
      setSaving(true)
      setError(null)
      setMessage(null)

      const response = await fetch(
        `http://127.0.0.1:8000/lessons/${lesson.id_lesson}/manage`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            title: title.trim(),
            content: editorContent.text || '',
            content_json: editorContent.json,
            status
          })
        }
      )

      if (!response.ok) {
        let errorData = {}

        try {
          errorData = await response.json()
        } catch {
          // La respuesta no contiene JSON
        }

        throw new Error(
          errorData.detail || 'No se pudieron guardar los cambios'
        )
      }

      setLessonContent(previous => ({
        ...previous,
        title: title.trim(),
        status,
        content: editorContent.text || '',
        content_json: editorContent.json
      }))

      setMessage(
        status === 'published'
          ? 'Lección publicada correctamente'
          : 'Borrador guardado correctamente'
      )

    } catch (error) {
      setError(error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="teacher-lesson-detail">

      <button type="button" onClick={onVolver}>
        ← Volver a las lecciones
      </button>

      <div className="teacher-section-heading">
        <span>CREADOR DE CONTENIDO</span>
        <h2>Editor de lecciones</h2>
      </div>

      {loading && <p>Cargando contenido...</p>}

      {error && <p role="alert">{error}</p>}

      {!loading && lessonContent && editorContent && (
        <div className="lesson-creator">

          <div className="lesson-creator-header">
            <div>
              <span>LECCIÓN</span>
              <h3>{lesson.title}</h3>
            </div>

            <span className={`lesson-status ${lessonContent.status}`}>
              {lessonContent.status === 'published'
                ? 'Publicado'
                : 'Borrador'}
            </span>
          </div>

          <div className="lesson-title-field">
            <label htmlFor="lesson-title">
              Título de la lección
            </label>

            <input
              id="lesson-title"
              type="text"
              value={title}
              onChange={event => setTitle(event.target.value)}
              maxLength={150}
            />
          </div>

          <div className="lesson-editor-heading">
            <h3>Contenido educativo</h3>
            <p>
              Construye el material de aprendizaje de tus estudiantes.
            </p>
          </div>

          <LessonEditor
            key={lesson.id_lesson}
            initialContent={editorContent.json}
            onChange={setEditorContent}
            token={token}
          />

          {message && (
            <p role="status">{message}</p>
          )}

          <div className="lesson-editor-actions">

            <button
              type="button"
              onClick={() => guardarLeccion('draft')}
              disabled={saving}
            >
              {saving ? 'Guardando...' : 'Guardar borrador'}
            </button>

            <button
              type="button"
              onClick={() => guardarLeccion('published')}
              disabled={saving}
            >
              {saving ? 'Guardando...' : 'Publicar lección'}
            </button>

          </div>

        </div>
      )}

    </section>
  )
}

export default TeacherLessonDetail
