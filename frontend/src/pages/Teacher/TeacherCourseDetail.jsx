
import { useEffect, useState } from 'react'
import TeacherUnitDetail from './TeacherUnitDetail'
import './TeacherCourseDetail.css'

function TeacherCourseDetail({ course, token, onVolver }) {
  const [units, setUnits] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [unitSelected, setUnitSelected] = useState(null)

  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(course.title)
  const [description, setDescription] = useState(course.description || '')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)

  const [creatingUnit, setCreatingUnit] = useState(false)
  const [unitTitle, setUnitTitle] = useState('')
  const [unitDescription, setUnitDescription] = useState('')
  const [savingUnit, setSavingUnit] = useState(false)

  const [editingUnit, setEditingUnit] = useState(null)
  const [editUnitTitle, setEditUnitTitle] = useState('')
  const [editUnitDescription, setEditUnitDescription] = useState('')
  const [updatingUnit, setUpdatingUnit] = useState(false)

  const [reordering, setReordering] = useState(false)

  const [unitToDelete, setUnitToDelete] = useState(null)
  const [deletingUnit, setDeletingUnit] = useState(null)

  async function obtenerUnidades() {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(
        `http://127.0.0.1:8000/units/course/${course.id_course}/manage`,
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
      setLoading(false)
    }
  }

  useEffect(() => {
    obtenerUnidades()
  }, [course.id_course, token])

  async function guardarCambios(event) {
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
        `http://127.0.0.1:8000/courses/${course.id_course}`,
        {
          method: 'PUT',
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
        throw new Error(data.detail || 'No se pudo actualizar el curso')
      }

      const cursoActualizado = await response.json()

      setTitle(cursoActualizado.title)
      setDescription(cursoActualizado.description || '')
      setEditing(false)
      setMessage('Los datos del curso se actualizaron correctamente.')

    } catch (error) {
      setError(error.message)
    } finally {
      setSaving(false)
    }
  }

  async function crearUnidad(event) {
    event.preventDefault()

    if (!unitTitle.trim()) {
      setError('El nombre de la unidad es obligatorio')
      return
    }

    try {
      setSavingUnit(true)
      setError(null)
      setMessage(null)

      const response = await fetch(
        `http://127.0.0.1:8000/units/course/${course.id_course}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            title: unitTitle.trim(),
            description: unitDescription.trim() || null
          })
        }
      )

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.detail || 'No se pudo crear la unidad')
      }

      setUnitTitle('')
      setUnitDescription('')
      setCreatingUnit(false)

      await obtenerUnidades()

      setMessage('La unidad se creó correctamente.')

    } catch (error) {
      setError(error.message)
    } finally {
      setSavingUnit(false)
    }
  }

  function iniciarEdicionUnidad(unit) {
    setEditingUnit(unit.id_unit)
    setEditUnitTitle(unit.title)
    setEditUnitDescription(unit.description || '')
    setUnitToDelete(null)
    setError(null)
    setMessage(null)
  }

  async function guardarEdicionUnidad(event) {
    event.preventDefault()

    if (!editUnitTitle.trim()) {
      setError('El nombre de la unidad es obligatorio')
      return
    }

    try {
      setUpdatingUnit(true)
      setError(null)
      setMessage(null)

      const response = await fetch(
        `http://127.0.0.1:8000/units/${editingUnit}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            title: editUnitTitle.trim(),
            description: editUnitDescription.trim() || null
          })
        }
      )

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.detail || 'No se pudo actualizar la unidad')
      }

      setEditingUnit(null)

      await obtenerUnidades()

      setMessage('La unidad se actualizó correctamente.')

    } catch (error) {
      setError(error.message)
    } finally {
      setUpdatingUnit(false)
    }
  }

  async function eliminarUnidad(unit) {
    try {
      setDeletingUnit(unit.id_unit)
      setError(null)
      setMessage(null)

      const response = await fetch(
        `http://127.0.0.1:8000/units/${unit.id_unit}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.detail || 'No se pudo eliminar la unidad')
      }

      setUnitToDelete(null)

      await obtenerUnidades()

      setMessage(`La unidad "${unit.title}" se eliminó correctamente.`)

    } catch (error) {
      setError(error.message)
    } finally {
      setDeletingUnit(null)
    }
  }

  async function cambiarOrden(unit, direction) {
    const currentIndex = units.findIndex(
      item => item.id_unit === unit.id_unit
    )

    const newIndex = currentIndex + direction

    if (
      newIndex < 0 ||
      newIndex >= units.length ||
      reordering ||
      deletingUnit !== null
    ) {
      return
    }

    const newUnits = [...units]

    const [movedUnit] = newUnits.splice(currentIndex, 1)
    newUnits.splice(newIndex, 0, movedUnit)

    try {
      setReordering(true)
      setError(null)
      setMessage(null)

      const response = await fetch(
        `http://127.0.0.1:8000/units/course/${course.id_course}/reorder`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            unit_ids: newUnits.map(item => item.id_unit)
          })
        }
      )

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.detail || 'No se pudo cambiar el orden')
      }

      setUnits(
        newUnits.map((item, index) => ({
          ...item,
          position: index + 1
        }))
      )

      setMessage('El orden de las unidades se actualizó.')

    } catch (error) {
      setError(error.message)
      await obtenerUnidades()
    } finally {
      setReordering(false)
    }
  }

  if (unitSelected) {
    return (
      <TeacherUnitDetail
        unit={unitSelected}
        token={token}
        onVolver={() => {
          setUnitSelected(null)
          obtenerUnidades()
        }}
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
            GESTIÓN DEL CURSO
          </span>

          <h2>{title}</h2>

          <p>
            {description || 'Este curso todavía no tiene una descripción.'}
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
        {!editing ? (
          <>
            <div className="course-information-heading">
              <div>
                <span className="course-panel-eyebrow">
                  CONFIGURACIÓN
                </span>
                <h3>Información del curso</h3>
                <p>
                  Consulta o modifica los datos generales de este curso.
                </p>
              </div>

              <button
                type="button"
                className="course-edit-button"
                onClick={() => {
                  setTitle(course.title)
                  setDescription(course.description || '')
                  setEditing(true)
                  setError(null)
                  setMessage(null)
                }}
              >
                <span>✎</span>
                Editar información
              </button>
            </div>

            <div className="course-information-content">
              <div>
                <span>Nombre del curso</span>
                <strong>{title}</strong>
              </div>

              <div>
                <span>Descripción</span>
                <p>{description || 'Sin descripción registrada.'}</p>
              </div>
            </div>
          </>
        ) : (
          <form onSubmit={guardarCambios}>
            <div className="course-information-heading">
              <div>
                <span className="course-panel-eyebrow">
                  CONFIGURACIÓN
                </span>
                <h3>Editar información</h3>
                <p>Actualiza los datos generales del curso.</p>
              </div>
            </div>

            <div className="course-form-field">
              <label htmlFor="edit-course-title">
                Nombre del curso
              </label>

              <input
                id="edit-course-title"
                type="text"
                value={title}
                onChange={event => setTitle(event.target.value)}
                maxLength={150}
                required
              />
            </div>

            <div className="course-form-field">
              <label htmlFor="edit-course-description">
                Descripción
              </label>

              <textarea
                id="edit-course-description"
                value={description}
                onChange={event => setDescription(event.target.value)}
                rows={4}
              />
            </div>

            <div className="course-form-actions">
              <button
                type="button"
                className="course-cancel-button"
                onClick={() => setEditing(false)}
                disabled={saving}
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="course-save-button"
                disabled={saving}
              >
                {saving ? 'Guardando...' : 'Guardar cambios'}
              </button>
            </div>
          </form>
        )}
      </section>

      {message && (
        <p className="course-feedback course-feedback-success" role="status">
          {message}
        </p>
      )}

      {error && (
        <p className="course-feedback course-feedback-error" role="alert">
          {error}
        </p>
      )}

      <section className="course-units-section">
        <div className="course-units-header">
          <div>
            <span className="course-panel-eyebrow">
              CONTENIDO EDUCATIVO
            </span>
            <h3>Unidades del curso</h3>
            <p>
              Organiza el aprendizaje en bloques temáticos y administra sus lecciones.
            </p>
          </div>

          <button
            type="button"
            className="course-create-unit-button"
            onClick={() => {
              setCreatingUnit(!creatingUnit)
              setError(null)
              setMessage(null)
            }}
          >
            <span>{creatingUnit ? '×' : '+'}</span>
            {creatingUnit ? 'Cancelar' : 'Nueva unidad'}
          </button>
        </div>

        {creatingUnit && (
          <form
            className="course-unit-form"
            onSubmit={crearUnidad}
          >
            <div className="course-unit-form-heading">
              <span>＋</span>
              <div>
                <h4>Crear nueva unidad</h4>
                <p>Define el nombre y la descripción de esta unidad.</p>
              </div>
            </div>

            <div className="course-form-field">
              <label htmlFor="new-unit-title">
                Nombre de la unidad
              </label>

              <input
                id="new-unit-title"
                type="text"
                value={unitTitle}
                onChange={event => setUnitTitle(event.target.value)}
                maxLength={150}
                placeholder="Ej. Introducción a la programación"
                required
              />
            </div>

            <div className="course-form-field">
              <label htmlFor="new-unit-description">
                Descripción
              </label>

              <textarea
                id="new-unit-description"
                value={unitDescription}
                onChange={event => setUnitDescription(event.target.value)}
                rows={3}
                placeholder="Describe brevemente el contenido de la unidad"
              />
            </div>

            <div className="course-form-actions">
              <button
                type="button"
                className="course-cancel-button"
                onClick={() => setCreatingUnit(false)}
                disabled={savingUnit}
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="course-save-button"
                disabled={savingUnit}
              >
                {savingUnit ? 'Creando...' : 'Crear unidad'}
              </button>
            </div>
          </form>
        )}

        {loading && (
          <p className="course-loading">Cargando unidades...</p>
        )}

        {!loading && units.length === 0 && (
          <div className="course-empty-units">
            <span>▦</span>
            <h4>Este curso todavía no tiene unidades</h4>
            <p>
              Crea la primera unidad para comenzar a estructurar el contenido.
            </p>
            <button
              type="button"
              onClick={() => setCreatingUnit(true)}
            >
              Crear primera unidad
            </button>
          </div>
        )}

        {!loading && units.length > 0 && (
          <div className="course-units-list">
            {units.map((unit, index) => (
              <article
                className="course-unit-card"
                key={unit.id_unit}
              >
                {unitToDelete === unit.id_unit ? (
                  <div className="course-unit-delete-confirmation">
                    <div className="course-unit-delete-icon">
                      <span>⌫</span>
                    </div>

                    <div className="course-unit-delete-content">
                      <h4>¿Eliminar esta unidad?</h4>

                      <p>
                        Estás a punto de eliminar <strong>{unit.title}</strong>.
                        También se eliminarán sus lecciones, recursos y ejercicios.
                        Esta acción no se puede deshacer.
                      </p>

                      <div className="course-unit-delete-actions">
                        <button
                          type="button"
                          className="course-unit-delete-cancel-button"
                          onClick={() => setUnitToDelete(null)}
                          disabled={deletingUnit !== null}
                        >
                          Cancelar
                        </button>

                        <button
                          type="button"
                          className="course-unit-delete-confirm-button"
                          onClick={() => eliminarUnidad(unit)}
                          disabled={deletingUnit !== null}
                        >
                          {deletingUnit === unit.id_unit
                            ? 'Eliminando...'
                            : 'Sí, eliminar unidad'}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : editingUnit === unit.id_unit ? (
                  <form
                    className="course-unit-edit-form"
                    onSubmit={guardarEdicionUnidad}
                  >
                    <div className="course-unit-form-heading">
                      <span>✎</span>
                      <div>
                        <h4>Editar unidad</h4>
                        <p>Modifica la información de esta unidad.</p>
                      </div>
                    </div>

                    <div className="course-form-field">
                      <label htmlFor={`unit-title-${unit.id_unit}`}>
                        Nombre de la unidad
                      </label>

                      <input
                        id={`unit-title-${unit.id_unit}`}
                        type="text"
                        value={editUnitTitle}
                        onChange={event => setEditUnitTitle(event.target.value)}
                        maxLength={150}
                        required
                      />
                    </div>

                    <div className="course-form-field">
                      <label htmlFor={`unit-description-${unit.id_unit}`}>
                        Descripción
                      </label>

                      <textarea
                        id={`unit-description-${unit.id_unit}`}
                        value={editUnitDescription}
                        onChange={event => setEditUnitDescription(event.target.value)}
                        rows={3}
                      />
                    </div>

                    <div className="course-form-actions">
                      <button
                        type="button"
                        className="course-cancel-button"
                        onClick={() => setEditingUnit(null)}
                        disabled={updatingUnit}
                      >
                        Cancelar
                      </button>

                      <button
                        type="submit"
                        className="course-save-button"
                        disabled={updatingUnit}
                      >
                        {updatingUnit ? 'Guardando...' : 'Guardar cambios'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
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
                          {unit.description || 'Esta unidad todavía no tiene una descripción.'}
                        </p>

                        <span className="course-unit-lessons">
                          <span>▤</span>
                          {unit.total_lessons} lecciones
                        </span>
                      </div>
                    </div>

                    <div className="course-unit-card-footer">
                      <div className="course-unit-order-actions">
                        <span>Orden:</span>

                        <button
                          type="button"
                          onClick={() => cambiarOrden(unit, -1)}
                          disabled={index === 0 || reordering || deletingUnit !== null}
                          title="Subir unidad"
                        >
                          ↑
                        </button>

                        <button
                          type="button"
                          onClick={() => cambiarOrden(unit, 1)}
                          disabled={index === units.length - 1 || reordering || deletingUnit !== null}
                          title="Bajar unidad"
                        >
                          ↓
                        </button>
                      </div>

                      <div className="course-unit-main-actions">
                        <button
                          type="button"
                          className="course-unit-edit-button"
                          onClick={() => iniciarEdicionUnidad(unit)}
                          disabled={deletingUnit !== null}
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          className="course-unit-open-button"
                          onClick={() => setUnitSelected(unit)}
                          disabled={deletingUnit !== null}
                        >
                          Administrar lecciones
                          <span>→</span>
                        </button>

                        <button
                          type="button"
                          className="course-unit-delete-button"
                          onClick={() => {
                            setUnitToDelete(unit.id_unit)
                            setError(null)
                            setMessage(null)
                          }}
                          disabled={deletingUnit !== null || reordering}
                          title="Eliminar unidad"
                        >
                          <span>⌫</span>
                          Eliminar
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

    </section>
  )
}

export default TeacherCourseDetail
