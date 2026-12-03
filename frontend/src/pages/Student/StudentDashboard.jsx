
import { useState } from 'react'
import StudentCourses from './StudentCourses'
import StudentCourseDetail from './StudentCourseDetail'

function StudentDashboard({ usuario, token }) {
  const [seccion, setSeccion] = useState('cursos')
  const [cursoSeleccionado, setCursoSeleccionado] = useState(null)

  function cambiarSeccion(nuevaSeccion) {
    setSeccion(nuevaSeccion)
    setCursoSeleccionado(null)
  }

  return (
    <div className="teacher-dashboard">

      <aside className="teacher-sidebar">

        <div className="teacher-sidebar-header">
          <h2>Aula Virtual</h2>
          <span>Área del estudiante</span>
        </div>

        <nav className="teacher-sidebar-nav">

          <button
            className={seccion === 'cursos' ? 'active' : ''}
            onClick={() => cambiarSeccion('cursos')}
          >
            Mis cursos
          </button>

          <button
            className={seccion === 'progreso' ? 'active' : ''}
            onClick={() => cambiarSeccion('progreso')}
          >
            Mi progreso
          </button>

        </nav>

        <div className="teacher-sidebar-footer">
          <span>Sesión iniciada como</span>
          <strong>{usuario?.name || 'Estudiante'}</strong>
        </div>

      </aside>

      <main className="teacher-main">

        <header className="teacher-topbar">
          <div>
            <h1>
              {cursoSeleccionado
                ? cursoSeleccionado.title
                : seccion === 'cursos'
                  ? 'Mis cursos'
                  : 'Mi progreso'}
            </h1>

            <p>
              Bienvenido, {usuario?.name || 'estudiante'}.
            </p>
          </div>
        </header>

        <div className="teacher-content">

          {seccion === 'cursos' && !cursoSeleccionado && (
            <StudentCourses
              token={token}
              onSeleccionarCurso={setCursoSeleccionado}
            />
          )}

          {seccion === 'cursos' && cursoSeleccionado && (
            <StudentCourseDetail
              course={cursoSeleccionado}
              token={token}
              onVolver={() => setCursoSeleccionado(null)}
            />
          )}

          {seccion === 'progreso' && (
            <section className="teacher-quick-actions">
              <h2>Mi progreso</h2>

              <p>
                Aquí podrás consultar tu avance en los cursos y lecciones.
              </p>

              <p>
                Esta sección estará disponible cuando conectemos el
                seguimiento de aprendizaje.
              </p>
            </section>
          )}

        </div>

      </main>

    </div>
  )
}

export default StudentDashboard
