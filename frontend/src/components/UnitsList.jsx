
import { useState } from 'react'

function UnitsList({ units }) {
  const [selectedUnit, setSelectedUnit] = useState(null)
  const [lessons, setLessons] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function seleccionarUnidad(unit) {
    if (selectedUnit === unit.id_unit) {
      setSelectedUnit(null)
      setLessons([])
      setError(null)
      return
    }

    setSelectedUnit(unit.id_unit)
    setLessons([])
    setError(null)

    if (unit.total_lessons === 0) {
      return
    }

    setLoading(true)

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/lessons/unit/${unit.id_unit}`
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

  return (
    <section className="units" id="contenido-curso">

      <h2>Contenido del curso</h2>

      {units.map(unit => (
        <div className="unit-container" key={unit.id_unit}>

          <button
            className="unit"
            type="button"
            onClick={() => seleccionarUnidad(unit)}
          >

            <div>
              <h3>
                Unidad {unit.position}. {unit.title}
              </h3>

              <p>{unit.description}</p>
            </div>

            <span>
              {unit.total_lessons > 0
                ? `${unit.total_lessons} lecciones`
                : 'Próximamente'}
            </span>

          </button>

          {selectedUnit === unit.id_unit && (
            <div className="lessons">

              {loading && <p>Cargando lecciones...</p>}

              {error && <p>{error}</p>}

              {!loading && !error && lessons.map(lesson => (
                <div className="lesson" key={lesson.id_lesson}>
                  <span>{lesson.position}.</span>
                  <p>{lesson.title}</p>
                </div>
              ))}

              {!loading && !error && unit.total_lessons === 0 && (
                <p>Esta unidad todavía no tiene lecciones disponibles.</p>
              )}

            </div>
          )}

        </div>
      ))}

    </section>
  )
}

export default UnitsList
