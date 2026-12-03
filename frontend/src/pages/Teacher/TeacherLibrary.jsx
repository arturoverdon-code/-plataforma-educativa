
import { useEffect, useState } from 'react'
import './TeacherLibrary.css'

function TeacherLibrary({ token }) {
  const [recursos, setRecursos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [recursoEditando, setRecursoEditando] = useState(null)
  const [recursoEliminar, setRecursoEliminar] = useState(null)

  const [guardando, setGuardando] = useState(false)
  const [eliminando, setEliminando] = useState(false)
  const [mensaje, setMensaje] = useState('')

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [resourceType, setResourceType] = useState('document')
  const [url, setUrl] = useState('')
  const [category, setCategory] = useState('')

  // Consultar los recursos de la biblioteca
  const obtenerRecursos = async () => {
    try {
      setLoading(true)
      setError(null)

      const respuesta = await fetch(
        'http://127.0.0.1:8000/library-resources/',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!respuesta.ok) {
        throw new Error('No se pudieron obtener los recursos.')
      }

      const datos = await respuesta.json()
      setRecursos(datos)
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  // Cargar recursos al abrir la biblioteca
  useEffect(() => {
    if (token) {
      obtenerRecursos()
    } else {
      setError('No se encontró el token de autenticación.')
      setLoading(false)
    }
  }, [token])

  // Limpiar formulario
  const limpiarFormulario = () => {
    setTitle('')
    setDescription('')
    setResourceType('document')
    setUrl('')
    setCategory('')
    setRecursoEditando(null)
    setMostrarFormulario(false)
  }

  // Abrir formulario para registrar
  const abrirFormularioAgregar = () => {
    limpiarFormulario()
    setError(null)
    setMensaje('')
    setMostrarFormulario(true)
  }

  // Abrir formulario para editar
  const editarRecurso = (recurso) => {
    setTitle(recurso.title)
    setDescription(recurso.description || '')
    setResourceType(recurso.resource_type)
    setUrl(recurso.url)
    setCategory(recurso.category || '')

    setRecursoEditando(recurso)
    setMostrarFormulario(true)
    setError(null)
    setMensaje('')
  }

  // Registrar o actualizar recurso
  const guardarRecurso = async (e) => {
    e.preventDefault()

    try {
      setGuardando(true)
      setMensaje('')
      setError(null)

      const editando = recursoEditando !== null

      const urlPeticion = editando
        ? `http://127.0.0.1:8000/library-resources/${recursoEditando.id_library_resource}`
        : 'http://127.0.0.1:8000/library-resources/'

      const respuesta = await fetch(urlPeticion, {
        method: editando ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || null,
          resource_type: resourceType,
          url: url.trim(),
          category: category.trim() || null
        })
      })

      const datos = await respuesta.json()

      if (!respuesta.ok) {
        throw new Error(
          datos.detail || 'No se pudo guardar el recurso.'
        )
      }

      if (editando) {
        setRecursos(prev =>
          prev.map(recurso =>
            recurso.id_library_resource === datos.id_library_resource
              ? datos
              : recurso
          )
        )

        setMensaje('Recurso actualizado correctamente.')
      } else {
        setRecursos(prev => [datos, ...prev])
        setMensaje('Recurso agregado correctamente.')
      }

      limpiarFormulario()
    } catch (error) {
      setError(error.message)
    } finally {
      setGuardando(false)
    }
  }

  // Confirmar eliminación
  const confirmarEliminacion = async () => {
    if (!recursoEliminar) return

    try {
      setEliminando(true)
      setError(null)
      setMensaje('')

      const respuesta = await fetch(
        `http://127.0.0.1:8000/library-resources/${recursoEliminar.id_library_resource}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!respuesta.ok) {
        const datos = await respuesta.json()
        throw new Error(
          datos.detail || 'No se pudo eliminar el recurso.'
        )
      }

      setRecursos(prev =>
        prev.filter(
          recurso =>
            recurso.id_library_resource !==
            recursoEliminar.id_library_resource
        )
      )

      setRecursoEliminar(null)
      setMensaje('Recurso eliminado correctamente.')
    } catch (error) {
      setError(error.message)
    } finally {
      setEliminando(false)
    }
  }

  // Calcular estadísticas
  const documentos = recursos.filter(
    recurso => recurso.resource_type === 'document'
  ).length

  const libros = recursos.filter(
    recurso => recurso.resource_type === 'book'
  ).length

  const enlaces = recursos.filter(
    recurso => recurso.resource_type === 'external_link'
  ).length

  return (
    <div className="teacher-library">

      <div className="library-header">
        <div>
          <span>ÁREA DE CONOCIMIENTO</span>
          <h2>Biblioteca de recursos</h2>
          <p>
            Organiza, consulta y administra materiales educativos
            para complementar tus cursos.
          </p>
        </div>

        <button
          type="button"
          className="library-add-button"
          onClick={abrirFormularioAgregar}
        >
          <span>＋</span>
          Agregar recurso
        </button>
      </div>

      {mensaje && (
        <div className="library-message">
          {mensaje}
        </div>
      )}

      {error && !loading && (
        <div className="library-message library-message-error">
          {error}
        </div>
      )}

      {/* Formulario para agregar o editar recursos */}
      {mostrarFormulario && (
        <form
          className="library-form"
          onSubmit={guardarRecurso}
        >
          <h3>
            {recursoEditando
              ? 'Editar recurso'
              : 'Registrar nuevo recurso'}
          </h3>

          <div className="library-form-group">
            <label htmlFor="resource-title">Título</label>
            <input
              id="resource-title"
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Ej. Introducción a la programación"
              maxLength={150}
              required
            />
          </div>

          <div className="library-form-group">
            <label htmlFor="resource-description">Descripción</label>
            <textarea
              id="resource-description"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Describe brevemente el material..."
              rows={3}
            />
          </div>

          <div className="library-form-group">
            <label htmlFor="resource-type">Tipo de recurso</label>
            <select
              id="resource-type"
              value={resourceType}
              onChange={e => setResourceType(e.target.value)}
              required
            >
              <option value="book">Libro</option>
              <option value="document">Documento</option>
              <option value="article">Artículo</option>
              <option value="video">Video</option>
              <option value="external_link">Enlace externo</option>
              <option value="image">Imagen</option>
            </select>
          </div>

          <div className="library-form-group">
            <label htmlFor="resource-url">URL del recurso</label>
            <input
              id="resource-url"
              type="url"
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="https://..."
              required
            />
          </div>

          <div className="library-form-group">
            <label htmlFor="resource-category">Categoría</label>
            <input
              id="resource-category"
              type="text"
              value={category}
              onChange={e => setCategory(e.target.value)}
              placeholder="Ej. Programación, Matemáticas..."
              maxLength={100}
            />
          </div>

          <div className="library-form-actions">
            <button
              type="button"
              onClick={limpiarFormulario}
              disabled={guardando}
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={guardando}
            >
              {guardando
                ? 'Guardando...'
                : recursoEditando
                  ? 'Guardar cambios'
                  : 'Guardar recurso'}
            </button>
          </div>
        </form>
      )}

      <div className="library-welcome">
        <div>
          <span>BIBLIOTECA DOCENTE</span>
          <h2>Todo tu material educativo en un solo lugar</h2>
          <p>
            Reúne libros, documentos, artículos, videos y otros
            materiales de apoyo para enriquecer la experiencia
            de aprendizaje de tus estudiantes.
          </p>
        </div>
      </div>

      <div className="library-stats">
        <article className="library-stat-card">
          <span>Documentos</span>
          <strong>{documentos}</strong>
        </article>

        <article className="library-stat-card">
          <span>Libros</span>
          <strong>{libros}</strong>
        </article>

        <article className="library-stat-card">
          <span>Enlaces</span>
          <strong>{enlaces}</strong>
        </article>
      </div>

      {loading && (
        <div className="library-empty">
          <h3>Cargando biblioteca...</h3>
          <p>Estamos consultando tus recursos.</p>
        </div>
      )}

      {!loading && error && (
        <div className="library-empty">
          <h3>No se pudo cargar la biblioteca</h3>
          <p>{error}</p>

          <button type="button" onClick={obtenerRecursos}>
            Intentar nuevamente
          </button>
        </div>
      )}

      {!loading && !error && recursos.length === 0 && (
        <div className="library-empty">
          <div className="library-empty-icon">▤</div>
          <h3>Tu biblioteca está vacía</h3>
          <p>
            Todavía no tienes recursos registrados.
            Cuando agregues materiales, aparecerán organizados
            en este espacio.
          </p>
        </div>
      )}

      {!loading && !error && recursos.length > 0 && (
        <div className="library-resources">
          {recursos.map(recurso => (
            <article
              className="library-resource-card"
              key={recurso.id_library_resource}
            >
              <span>
                {recurso.resource_type.replace('_', ' ')}
              </span>

              <h3>{recurso.title}</h3>

              <p>
                {recurso.description || 'Sin descripción.'}
              </p>

              {recurso.category && (
                <small>{recurso.category}</small>
              )}

              <a
                href={recurso.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Consultar recurso
              </a>

              <button
                type="button"
                className="library-resource-edit-button"
                onClick={() => editarRecurso(recurso)}
                disabled={eliminando}
              >
                Editar recurso
              </button>

              <button
                type="button"
                className="library-resource-delete-button"
                onClick={() => {
                  setRecursoEliminar(recurso)
                  setMensaje('')
                  setError(null)
                }}
                disabled={eliminando}
              >
                Eliminar recurso
              </button>
            </article>
          ))}
        </div>
      )}

      {/* Confirmación de eliminación */}
      {recursoEliminar && (
        <div className="library-delete-confirmation">
          <div>
            <h3>¿Eliminar este recurso?</h3>

            <p>
              Estás a punto de eliminar
              {' '}<strong>{recursoEliminar.title}</strong>.
              Esta acción no se puede deshacer.
            </p>
          </div>

          <div className="library-delete-actions">
            <button
              type="button"
              onClick={() => setRecursoEliminar(null)}
              disabled={eliminando}
            >
              Cancelar
            </button>

            <button
              type="button"
              onClick={confirmarEliminacion}
              disabled={eliminando}
            >
              {eliminando ? 'Eliminando...' : 'Sí, eliminar'}
            </button>
          </div>
        </div>
      )}

    </div>
  )
}

export default TeacherLibrary
