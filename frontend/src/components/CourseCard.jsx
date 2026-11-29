
function CourseCard() {
  return (
    <section className="course">
      <h2>Fundamentos de Programación</h2>

      <p>
        Aprende los conceptos esenciales de la programación
        desde cero.
      </p>

      <div className="progress">
        <div className="progress-info">
          <span>Progreso del curso</span>
          <strong>0%</strong>
        </div>

        <div className="progress-bar">
          <div className="progress-value"></div>
        </div>
      </div>

      <button type="button">
        Continuar aprendiendo
      </button>
    </section>
  )
}

export default CourseCard
