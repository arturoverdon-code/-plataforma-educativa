
import { useEffect, useRef } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import { mergeAttributes } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import { Mathematics } from '@tiptap/extension-mathematics'
import { TableKit } from '@tiptap/extension-table'
import Youtube from '@tiptap/extension-youtube'
import 'katex/dist/katex.min.css'
import './LessonEditor.css'

// Extensión de imágenes con pie de figura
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
      [
        'img',
        mergeAttributes(imageAttributes)
      ],
      ...(caption
        ? [
            [
              'figcaption',
              { class: 'lesson-image-caption' },
              caption
            ]
          ]
        : [])
    ]
  }
})


function LessonEditor({ initialContent, onChange, token }) {

  const fileInputRef = useRef(null)

  const editor = useEditor({

    extensions: [
      StarterKit,

      EducationalImage.configure({
        inline: false,
        allowBase64: false
      }),

      Mathematics.configure({

        inlineOptions: {
          onClick: (node, pos) => {

            const latex = window.prompt(
              'Edita la fórmula matemática:',
              node.attrs.latex
            )

            if (latex === null || !latex.trim()) return

            editor.chain()
              .setNodeSelection(pos)
              .updateInlineMath({ latex })
              .focus()
              .run()

          }
        },

        blockOptions: {
          onClick: (node, pos) => {

            const latex = window.prompt(
              'Edita la ecuación matemática:',
              node.attrs.latex
            )

            if (latex === null || !latex.trim()) return

            editor.chain()
              .setNodeSelection(pos)
              .updateBlockMath({ latex })
              .focus()
              .run()

          }
        },

        katexOptions: {
          throwOnError: false
        }

      }),

      TableKit.configure({
        table: {
          resizable: true
        }
      }),

      Youtube.configure({
        controls: true,
        nocookie: true,
        width: 640,
        height: 360
      })
    ],

    content: '<p>Comienza a escribir tu lección...</p>',

    onUpdate: ({ editor }) => {

      if (onChange) {
        onChange({
          json: editor.getJSON(),
          html: editor.getHTML(),
          text: editor.getText()
        })
      }

    }
  })


  // Cargar el contenido inicial
  useEffect(() => {

    if (editor && initialContent) {
      editor.commands.setContent(initialContent, {
        emitUpdate: false
      })
    }

  }, [editor])


  // Insertar fórmula en línea
  function insertarFormulaEnLinea() {

    const latex = window.prompt(
      'Escribe la fórmula en formato LaTeX:',
      'x^2 + y^2 = z^2'
    )

    if (latex === null || !latex.trim()) return

    editor.chain()
      .focus()
      .insertInlineMath({ latex })
      .run()

  }


  // Insertar ecuación en bloque
  function insertarEcuacion() {

    const latex = window.prompt(
      'Escribe la ecuación en formato LaTeX:',
      '\\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}'
    )

    if (latex === null || !latex.trim()) return

    editor.chain()
      .focus()
      .insertBlockMath({ latex })
      .run()

  }


  // Insertar plantilla matemática
  function insertarPlantilla(latex, tipo = 'inline') {

    if (tipo === 'block') {

      editor.chain()
        .focus()
        .insertBlockMath({ latex })
        .run()

    } else {

      editor.chain()
        .focus()
        .insertInlineMath({ latex })
        .run()

    }

  }


  // Insertar tabla
  function insertarTabla(filas, columnas) {

    editor.chain()
      .focus()
      .insertTable({
        rows: filas,
        cols: columnas,
        withHeaderRow: true
      })
      .run()

  }


  // Insertar video de YouTube
  function insertarVideoYoutube() {

    const url = window.prompt(
      'Pega el enlace del video de YouTube:'
    )

    if (!url || !url.trim()) return

    try {

      const direccion = new URL(url.trim())

      const dominiosPermitidos = [
        'youtube.com',
        'www.youtube.com',
        'm.youtube.com',
        'youtu.be',
        'www.youtu.be',
        'youtube-nocookie.com',
        'www.youtube-nocookie.com'
      ]

      if (
        !['http:', 'https:'].includes(direccion.protocol) ||
        !dominiosPermitidos.includes(direccion.hostname)
      ) {
        window.alert('Introduce un enlace válido de YouTube.')
        return
      }

      editor.chain()
        .focus()
        .setYoutubeVideo({
          src: direccion.href,
          width: 640,
          height: 360
        })
        .run()

    } catch {

      window.alert('El enlace del video no es válido.')

    }

  }


  // Solicitar pie de imagen
  function solicitarPieImagen() {

    return window.prompt(
      'Escribe el pie de imagen (opcional):'
    )

  }


  // Insertar imagen mediante URL
  function insertarImagenURL() {

    const url = window.prompt(
      'Introduce la dirección URL de la imagen:'
    )

    if (!url) return

    try {

      const direccion = new URL(url)

      if (!['http:', 'https:'].includes(direccion.protocol)) {
        window.alert('Introduce una dirección HTTP o HTTPS válida.')
        return
      }

      const caption = solicitarPieImagen()

      editor.chain().focus().setImage({
        src: direccion.href,
        alt: 'Imagen educativa',
        caption: caption?.trim() || null
      }).run()

    } catch {

      window.alert('La dirección de la imagen no es válida.')

    }

  }


  // Abrir selector de imágenes
  function seleccionarImagen() {

    fileInputRef.current?.click()

  }


  // Subir imagen al backend
  async function subirImagen(event) {

    const archivo = event.target.files?.[0]

    if (!archivo) return

    if (!token) {

      window.alert('Debes iniciar sesión como profesor.')
      event.target.value = ''
      return

    }

    const tiposPermitidos = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp'
    ]

    if (!tiposPermitidos.includes(archivo.type)) {

      window.alert('Selecciona una imagen JPG, PNG, GIF o WebP.')
      event.target.value = ''
      return

    }

    if (archivo.size > 5 * 1024 * 1024) {

      window.alert('La imagen no puede superar los 5 MB.')
      event.target.value = ''
      return

    }

    try {

      const caption = solicitarPieImagen()

      const formulario = new FormData()
      formulario.append('file', archivo)

      const response = await fetch(
        'http://127.0.0.1:8000/uploads/images',
        {
          method: 'POST',

          headers: {
            Authorization: `Bearer ${token}`
          },

          body: formulario
        }
      )

      if (!response.ok) {

        const data = await response.json()

        throw new Error(
          data.detail || 'No se pudo subir la imagen'
        )

      }

      const data = await response.json()

      const imagenURL = new URL(
        data.url,
        'http://127.0.0.1:8000'
      ).href

      editor.chain().focus().setImage({

        src: imagenURL,
        alt: archivo.name,
        caption: caption?.trim() || null

      }).run()

    } catch (error) {

      window.alert(error.message)

    } finally {

      event.target.value = ''

    }

  }


  // Editar el pie de una imagen existente
  function editarPieImagen() {

    if (!editor.isActive('image')) {

      window.alert('Primero selecciona una imagen.')
      return

    }

    const imagen = editor.getAttributes('image')

    const caption = window.prompt(
      'Edita el pie de imagen:',
      imagen.caption || ''
    )

    if (caption === null) return

    editor.chain().focus().updateAttributes('image', {
      caption: caption.trim() || null
    }).run()

  }


  if (!editor) {
    return <p>Preparando editor...</p>
  }


  return (

    <div className="lesson-editor">

      <div className="lesson-editor-toolbar">

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={editor.isActive('bold') ? 'active' : ''}
        >
          Negrita
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={editor.isActive('italic') ? 'active' : ''}
        >
          Cursiva
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={editor.isActive('heading', { level: 2 }) ? 'active' : ''}
        >
          Título
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={editor.isActive('bulletList') ? 'active' : ''}
        >
          Lista
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={editor.isActive('orderedList') ? 'active' : ''}
        >
          Lista numerada
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          className={editor.isActive('codeBlock') ? 'active' : ''}
        >
          Código
        </button>

        <button
          type="button"
          onClick={insertarFormulaEnLinea}
        >
          Fórmula en línea
        </button>

        <button
          type="button"
          onClick={insertarEcuacion}
        >
          Ecuación en bloque
        </button>

        <button
          type="button"
          onClick={insertarImagenURL}
        >
          Insertar imagen URL
        </button>

        <button
          type="button"
          onClick={seleccionarImagen}
        >
          Subir imagen
        </button>

        <button
          type="button"
          onClick={editarPieImagen}
          disabled={!editor.isActive('image')}
        >
          Editar pie de imagen
        </button>

        <button
          type="button"
          onClick={insertarVideoYoutube}
        >
          Insertar video YouTube
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          onChange={subirImagen}
          hidden
        />

      </div>


      {/* PANEL MATEMÁTICO */}

      <div className="lesson-math-panel">

        <p className="lesson-math-panel-title">
          Herramientas matemáticas
        </p>

        <div className="lesson-math-panel-group">

          <button
            type="button"
            title="Insertar fracción"
            onClick={() => insertarPlantilla('\\frac{a}{b}')}
          >
            a/b
          </button>

          <button
            type="button"
            title="Insertar raíz cuadrada"
            onClick={() => insertarPlantilla('\\sqrt{x}')}
          >
            √x
          </button>

          <button
            type="button"
            title="Insertar potencia"
            onClick={() => insertarPlantilla('x^{2}')}
          >
            x²
          </button>

          <button
            type="button"
            title="Insertar integral"
            onClick={() => insertarPlantilla('\\int f(x)\\,dx')}
          >
            ∫
          </button>

          <button
            type="button"
            title="Insertar sumatoria"
            onClick={() => insertarPlantilla('\\sum_{i=1}^{n} x_i')}
          >
            Σ
          </button>

          <button
            type="button"
            title="Insertar límite"
            onClick={() => insertarPlantilla('\\lim_{x \\to 0} f(x)')}
          >
            lim
          </button>

          <button
            type="button"
            title="Insertar matriz 2 por 2"
            onClick={() => insertarPlantilla(
              '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}',
              'block'
            )}
          >
            Matriz
          </button>

        </div>

        <p className="lesson-math-panel-description">
          Selecciona un símbolo para insertarlo en el documento.
        </p>

      </div>


      {/* PANEL DE TABLAS */}

      <div className="lesson-table-panel">

        <p className="lesson-table-panel-title">
          Herramientas de tablas
        </p>

        <div className="lesson-table-panel-group">

          <button
            type="button"
            onClick={() => insertarTabla(2, 2)}
          >
            Tabla 2 × 2
          </button>

          <button
            type="button"
            onClick={() => insertarTabla(3, 3)}
          >
            Tabla 3 × 3
          </button>

          <button
            type="button"
            onClick={() => insertarTabla(3, 4)}
          >
            Tabla 3 × 4
          </button>

          <button
            type="button"
            disabled={!editor.can().addRowAfter()}
            onClick={() => editor.chain().focus().addRowAfter().run()}
          >
            Agregar fila
          </button>

          <button
            type="button"
            disabled={!editor.can().addColumnAfter()}
            onClick={() => editor.chain().focus().addColumnAfter().run()}
          >
            Agregar columna
          </button>

          <button
            type="button"
            disabled={!editor.can().deleteRow()}
            onClick={() => editor.chain().focus().deleteRow().run()}
          >
            Eliminar fila
          </button>

          <button
            type="button"
            disabled={!editor.can().deleteColumn()}
            onClick={() => editor.chain().focus().deleteColumn().run()}
          >
            Eliminar columna
          </button>

          <button
            type="button"
            disabled={!editor.can().toggleHeaderRow()}
            onClick={() => editor.chain().focus().toggleHeaderRow().run()}
          >
            Alternar encabezado
          </button>

          <button
            type="button"
            disabled={!editor.can().deleteTable()}
            onClick={() => editor.chain().focus().deleteTable().run()}
          >
            Eliminar tabla
          </button>

        </div>

        <p className="lesson-table-panel-description">
          Para modificar filas o columnas, coloca el cursor dentro de una tabla.
        </p>

      </div>


      <EditorContent
        editor={editor}
        className="lesson-editor-content"
      />

    </div>

  )

}

export default LessonEditor
