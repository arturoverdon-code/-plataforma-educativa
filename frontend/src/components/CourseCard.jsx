
function CourseCard({ course, progress = 0, onContinuar }) {
  const progreso = Math.min(100, Math.max(0, Number(progress) || 0))

  return (
    <section className="course">
      <h2>{course.title}</h2>

      <p>
        {course.description || 'Explora el contenido de este curso y desarrolla nuevas habilidades.'}
      </p>

      <div className="progress">
        <div className="progress-info">
          <span>Progreso del curso</span>
          <strong>{progreso}%</strong>
        </div>

        <div
          className="progress-bar"
          role="progressbar"
          aria-valuenow={progreso}
          aria-valuemin="0"
          aria-valuemax="100"
          aria-label="Progreso del curso"
        >
          <div
            className="progress-value"
            style={{ width: `${progreso}%` }}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={onContinuar}
        disabled={!onContinuar}
      >
        Continuar aprendiendo
      </button>
    </section>
  )
}

export default CourseCard
