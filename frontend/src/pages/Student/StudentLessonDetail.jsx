
import { useEffect, useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import { mergeAttributes } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import { Mathematics } from '@tiptap/extension-mathematics'
import { TableKit } from '@tiptap/extension-table'
import Youtube from '@tiptap/extension-youtube'
import 'katex/dist/katex.min.css'
import './StudentLessonDetail.css'

// Imágenes educativas con pie de figura
const EducationalImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),

      caption: {
        default: null,
        parseHTML: element => {
          return element.querySelector('figcaption')?.textContent || null
        },
        renderHTML: () => ({})
      }
    }
  },

  parseHTML() {
    return [
      {
        tag: 'figure.lesson-image-figure',
        getAttrs: element => {
          const img = element.querySelector('img')

          if (!img) return false

          return {
            src: img.getAttribute('src'),
            alt: img.getAttribute('alt'),
            title: img.getAttribute('title'),
            caption: element.querySelector('figcaption')?.textContent || null
          }
        }
      },
      {
        tag: 'img[src]'
      }
    ]
  },

  renderHTML({ HTMLAttributes }) {
    const { caption, ...imageAttributes } = HTMLAttributes

    return [
      'figure',
      { class: 'lesson-image-figure' },
      ['img', mergeAttributes(imageAttributes)],
      ...(caption
        ? [[
            'figcaption',
            { class: 'lesson-image-caption' },
            caption
          ]]
        : [])
    ]
  }
})

function StudentLessonViewer({ content }) {
  const editor = useEditor({
    editable: false,

    extensions: [
      StarterKit,

      EducationalImage.configure({
        inline: false,
        allowBase64: false
      }),

      Mathematics.configure({
        katexOptions: {
          throwOnError: false
        }
      }),

      TableKit,

      Youtube.configure({
        controls: true,
        nocookie: true,
        width: 640,
        height: 360
      })
    ],

    content: content || {
      type: 'doc',
      content: [{ type: 'paragraph' }]
    }
  })

  useEffect(() => {
    if (editor && content) {
      editor.commands.setContent(content, {
        emitUpdate: false
      })
      editor.setEditable(false)
    }
  }, [editor, content])

  if (!editor) {
    return <p>Preparando contenido...</p>
  }

  return (
    <div className="student-lesson-editor">
      <EditorContent
        editor={editor}
        className="student-lesson-content"
      />
    </div>
  )
}

function StudentLessonDetail({ lesson, token, onVolver }) {
  const [lessonContent, setLessonContent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function obtenerContenido() {
      try {
        setLoading(true)
        setError(null)

        const response = await fetch(
          `http://127.0.0.1:8000/lessons/${lesson.id_lesson}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        if (!response.ok) {
          throw new Error('No se pudo obtener el contenido de la lección')
        }

        const data = await response.json()

        let documento

        if (data.content_json?.type === 'doc') {
          documento = data.content_json
        } else if (data.content) {
          documento = {
            type: 'doc',
            content: data.content.split('\n').map(linea => ({
              type: 'paragraph',
              ...(linea.trim()
                ? {
                    content: [{
                      type: 'text',
                      text: linea
                    }]
                  }
                : {})
            }))
          }
        } else {
          documento = {
            type: 'doc',
            content: [{ type: 'paragraph' }]
          }
        }

        setLessonContent({
          ...data,
          content_json: documento
        })

      } catch (error) {
        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    obtenerContenido()
  }, [lesson.id_lesson, token])

  return (
    <section className="student-lesson-detail">

      <button
        type="button"
        className="student-lesson-back"
        onClick={onVolver}
      >
        ← Volver a las lecciones
      </button>

      {loading && (
        <p className="student-lesson-feedback">
          Cargando contenido...
        </p>
      )}

      {error && (
        <p className="student-lesson-error" role="alert">
          {error}
        </p>
      )}

      {!loading && lessonContent && (
        <>
          <header className="student-lesson-header">
            <span>CONTENIDO EDUCATIVO</span>

            <h2>{lessonContent.title}</h2>

            <p>
              Lección {lessonContent.position}
            </p>
          </header>

          <article className="student-lesson-panel">
            <StudentLessonViewer
              content={lessonContent.content_json}
            />
          </article>
        </>
      )}

    </section>
  )
}

export default StudentLessonDetail

