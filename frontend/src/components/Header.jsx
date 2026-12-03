
import { useState } from 'react'

function Header({
  onCambiarVista,
  onAbrirLogin,
  onCerrarSesion,
  usuario
}) {
  const [menuAbierto, setMenuAbierto] = useState(false)

  const esProfesor = usuario &&
    ['teacher', 'admin'].includes(usuario.role)

  function cambiarSeccion(seccion) {
    onCambiarVista(seccion)
    setMenuAbierto(false)
  }

  function abrirPanelProfesor() {
    onAbrirLogin()
    setMenuAbierto(false)
  }

  function cerrarSesion() {
    onCerrarSesion()
    setMenuAbierto(false)
  }

  return (
    <header className="header">

      <div className="logo-container">
        <div className="logo-icon">A</div>
        <div className="logo">
          Aula <span>Virtual</span>
        </div>
      </div>

      <nav className="navigation">
        <button
          type="button"
          className={!usuario ? 'active' : ''}
          onClick={() => cambiarSeccion('student')}
        >
          Inicio
        </button>

        {usuario?.role === 'student' && (
          <>
            <button
              type="button"
              onClick={() => cambiarSeccion('student')}
            >
              Mis cursos
            </button>

            <button
              type="button"
              onClick={() => cambiarSeccion('progreso')}
            >
              Mi progreso
            </button>
          </>
        )}
      </nav>

      <div className="user">

        <button
          type="button"
          className="user-menu-button"
          aria-expanded={menuAbierto}
          aria-haspopup="true"
          onClick={() => setMenuAbierto(!menuAbierto)}
        >
          <div className="user-avatar">
            {usuario?.name
              ? usuario.name.charAt(0).toUpperCase()
              : 'E'}
          </div>

          <span className="user-name">
            {usuario ? usuario.name : 'Estudiante'}
          </span>

          <span className={`user-arrow ${menuAbierto ? 'open' : ''}`}>
            ⌄
          </span>
        </button>

        {menuAbierto && (
          <div className="user-dropdown">

            <div className="user-dropdown-heading">
              <strong>{usuario?.name || 'Estudiante'}</strong>
              <span>{usuario?.email || 'Cuenta de visitante'}</span>
            </div>

            <div className="user-dropdown-divider"></div>

            {usuario ? (
              <>
                {esProfesor ? (
                  <button
                    type="button"
                    onClick={() => cambiarSeccion('teacher')}
                  >
                    <span>▦</span>
                    Panel del profesor
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => cambiarSeccion('student')}
                  >
                    <span>▦</span>
                    Área del estudiante
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setMenuAbierto(false)}
                >
                  <span>◉</span>
                  Mi perfil
                </button>

                <div className="user-dropdown-divider"></div>

                <button
                  type="button"
                  className="logout-button"
                  onClick={cerrarSesion}
                >
                  <span>↪</span>
                  Cerrar sesión
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={abrirPanelProfesor}
              >
                <span>▦</span>
                Acceso de profesor
              </button>
            )}

          </div>
        )}

      </div>
    </header>
  )
}

export default Header
