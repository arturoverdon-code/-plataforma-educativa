
import { useState } from 'react'

import TeacherCourses from './TeacherCourses'
import TeacherCourseDetail from './TeacherCourseDetail'
import TeacherContent from './TeacherContent'
import TeacherLibrary from './TeacherLibrary'


function TeacherDashboard({ usuario, token }) {

  const [seccion, setSeccion] = useState('resumen')
  const [cursoSeleccionado, setCursoSeleccionado] = useState(null)


  // Cambiar de sección y cerrar el curso seleccionado
  const cambiarSeccion = (nuevaSeccion) => {
    setSeccion(nuevaSeccion)
    setCursoSeleccionado(null)
  }


  return (
    <div className="teacher-layout">

      {/* Menú lateral */}
      <aside className="teacher-sidebar">

        <div className="sidebar-heading">
          <span>GESTIÓN DOCENTE</span>
        </div>

        <nav className="teacher-navigation">

          <button
            type="button"
            className={`teacher-nav-link ${seccion === 'resumen' ? 'active' : ''}`}
            onClick={() => cambiarSeccion('resumen')}
          >
            <span>▦</span>
            Resumen
          </button>

          <button
            type="button"
            className={`teacher-nav-link ${seccion === 'cursos' ? 'active' : ''}`}
            onClick={() => cambiarSeccion('cursos')}
          >
            <span>▤</span>
            Mis cursos
          </button>

          <button
            type="button"
            className={`teacher-nav-link ${seccion === 'contenido' ? 'active' : ''}`}
            onClick={() => cambiarSeccion('contenido')}
          >
            <span>✎</span>
            Crear contenido
          </button>

          <button
            type="button"
            className={`teacher-nav-link ${seccion === 'biblioteca' ? 'active' : ''}`}
            onClick={() => cambiarSeccion('biblioteca')}
          >
            <span>▣</span>
            Biblioteca
          </button>

        </nav>

        <div className="sidebar-footer">
          Aula Virtual
          <span>Panel docente</span>
        </div>

      </aside>


      {/* Contenido principal */}
      <main className="teacher-main">

        {/* Barra superior */}
        <header className="teacher-topbar">

          <div>
            <span>ESCRITORIO</span>
            <h1>Panel del profesor</h1>
          </div>

          <div className="teacher-profile">

            <div className="teacher-avatar">
              {usuario?.name?.charAt(0).toUpperCase()}
            </div>

            <span>{usuario?.name}</span>

          </div>

        </header>


        {/* Área de contenido */}
        <section className="teacher-content">

          {cursoSeleccionado ? (

            <TeacherCourseDetail
              course={cursoSeleccionado}
              token={token}
              onVolver={() => setCursoSeleccionado(null)}
            />

          ) : (

            <>

              {/* Resumen general */}
              {seccion === 'resumen' && (

                <>

                  <div className="teacher-welcome">

                    <div>
                      <span>ÁREA DOCENTE</span>

                      <h2>
                        ¡Bienvenido, {usuario?.name}!
                      </h2>

                      <p>
                        Administra tus cursos y crea contenido
                        para ayudar a tus estudiantes a aprender.
                      </p>
                    </div>

                  </div>


                  <div className="teacher-section-heading">

                    <div>
                      <h2>Resumen general</h2>
                      <p>Actividad de tu espacio educativo.</p>
                    </div>

                  </div>


                  <div className="teacher-stats">

                    <article className="teacher-stat-card">

                      <div className="stat-icon blue">▤</div>

                      <span>Mis cursos</span>
                      <strong>1</strong>
                      <small>Cursos asignados</small>

                    </article>


                    <article className="teacher-stat-card">

                      <div className="stat-icon purple">▦</div>

                      <span>Unidades</span>
                      <strong>7</strong>
                      <small>Unidades registradas</small>

                    </article>


                    <article className="teacher-stat-card">

                      <div className="stat-icon orange">▣</div>

                      <span>Lecciones</span>
                      <strong>7</strong>
                      <small>Lecciones registradas</small>

                    </article>

                  </div>


                  {/* Accesos rápidos */}
                  <section className="teacher-quick-actions">

                    <h2>Accesos rápidos</h2>

                    <div className="quick-actions-grid">

                      <button
                        type="button"
                        onClick={() => cambiarSeccion('cursos')}
                      >
                        <span>＋</span>

                        <div>
                          <strong>Mis cursos</strong>
                          <small>
                            Consulta tus cursos asignados.
                          </small>
                        </div>

                      </button>


                      <button
                        type="button"
                        onClick={() => cambiarSeccion('contenido')}
                      >
                        <span>✎</span>

                        <div>
                          <strong>Agregar contenido</strong>
                          <small>
                            Crea y edita lecciones educativas.
                          </small>
                        </div>

                      </button>

                    </div>

                  </section>

                </>

              )}


              {/* Gestión de cursos */}
              {seccion === 'cursos' && (

                <TeacherCourses
                  token={token}
                  onSeleccionarCurso={setCursoSeleccionado}
                />

              )}


              {/* Creación de contenido */}
              {seccion === 'contenido' && (

                <TeacherContent
                  token={token}
                />

              )}


              {/* Biblioteca de recursos */}
              {seccion === 'biblioteca' && (

                <TeacherLibrary
                  token={token}
                />

              )}

            </>

          )}

        </section>

      </main>

    </div>
  )
}


export default TeacherDashboard
