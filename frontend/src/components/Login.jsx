
import { useState } from 'react'
import './Login.css'

function Login({ onLogin, onVolver }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [recoveryMessage, setRecoveryMessage] = useState(null)

  async function iniciarSesion(event) {
    event.preventDefault()

    setLoading(true)
    setError(null)
    setRecoveryMessage(null)

    try {
      const response = await fetch('http://127.0.0.1:8000/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email,
          password
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'No se pudo iniciar sesión')
      }

      await onLogin(data.access_token)

    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-page">

      {/* Columna de presentación */}
      <section className="login-presentation">

        <div className="login-brand">
          <div className="login-brand-icon">A</div>
          <span>Aula <strong>Virtual</strong></span>
        </div>

        <div className="login-presentation-content">
          <span className="login-eyebrow">
            PLATAFORMA EDUCATIVA UNIVERSITARIA
          </span>

          <h1>
            Enseñar y aprender,
            <span> sin límites.</span>
          </h1>

          <p>
            Un espacio para compartir conocimientos,
            desarrollar habilidades y construir nuevas
            oportunidades de aprendizaje.
          </p>

          <div className="login-illustration">

            <svg
              viewBox="0 0 520 370"
              role="img"
              aria-label="Ilustración de libros, computadora y materiales educativos"
            >
              <circle cx="260" cy="180" r="145" fill="#dff1e6" />
              <circle cx="260" cy="180" r="112" fill="#edf7f0" />

              {/* Libros */}
              <rect x="75" y="255" width="135" height="24" rx="5" fill="#176b45" />
              <rect x="85" y="229" width="135" height="26" rx="5" fill="#8bc5a3" />
              <rect x="95" y="203" width="125" height="26" rx="5" fill="#ffffff" stroke="#176b45" strokeWidth="3" />

              {/* Computadora */}
              <rect x="205" y="105" width="190" height="125" rx="10" fill="#174d36" />
              <rect x="214" y="114" width="172" height="107" rx="5" fill="#ffffff" />

              <rect x="232" y="135" width="88" height="8" rx="4" fill="#176b45" />
              <rect x="232" y="153" width="125" height="6" rx="3" fill="#c4dfce" />
              <rect x="232" y="168" width="105" height="6" rx="3" fill="#c4dfce" />
              <rect x="232" y="183" width="75" height="6" rx="3" fill="#c4dfce" />

              <path d="M285 230 L315 230 L326 252 L274 252 Z" fill="#176b45" />
              <rect x="263" y="251" width="75" height="8" rx="4" fill="#174d36" />

              {/* Lápiz */}
              <path d="M390 250 L430 190 L442 198 L402 258 Z" fill="#e2a43b" />
              <path d="M390 250 L386 265 L402 258 Z" fill="#174d36" />

              {/* Planta */}
              <path d="M440 245 Q430 205 452 183" fill="none" stroke="#176b45" strokeWidth="5" strokeLinecap="round" />
              <path d="M446 207 Q420 188 419 173 Q443 175 451 195" fill="#8bc5a3" />
              <path d="M449 194 Q450 165 474 158 Q474 181 451 202" fill="#176b45" />
              <path d="M420 245 L475 245 L467 280 L428 280 Z" fill="#d5a16b" />

              {/* Detalles flotantes */}
              <circle cx="112" cy="105" r="8" fill="#e2a43b" />
              <circle cx="414" cy="90" r="6" fill="#8bc5a3" />
              <path d="M125 145 L137 145 M131 139 L131 151" stroke="#176b45" strokeWidth="4" strokeLinecap="round" />
              <path d="M370 65 L382 65 M376 59 L376 71" stroke="#e2a43b" strokeWidth="4" strokeLinecap="round" />

              {/* Base */}
              <ellipse cx="260" cy="294" rx="195" ry="13" fill="#c4dfce" />
            </svg>

          </div>

          <div className="login-presentation-footer">
            <span>Aprendizaje</span>
            <span className="login-footer-dot">•</span>
            <span>Conocimiento</span>
            <span className="login-footer-dot">•</span>
            <span>Comunidad</span>
          </div>
        </div>

      </section>

      {/* Columna del formulario */}
      <section className="login-form-section">

        <div className="login-form-wrapper">

          <button
            type="button"
            className="login-back-button"
            onClick={onVolver}
          >
            ← Volver al inicio
          </button>

          <div className="login-form-heading">
            <span>ACCESO DOCENTE</span>
            <h2>Bienvenido de nuevo</h2>
            <p>
              Ingresa tus datos para acceder a tu espacio de trabajo.
            </p>
          </div>

          <form onSubmit={iniciarSesion}>

            <div className="login-field">
              <label htmlFor="email">
                Correo electrónico
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={event => setEmail(event.target.value)}
                placeholder="nombre@universidad.edu"
                autoComplete="username"
                required
              />
            </div>

            <div className="login-field">
              <label htmlFor="password">
                Contraseña
              </label>

              <input
                id="password"
                type="password"
                value={password}
                onChange={event => setPassword(event.target.value)}
                placeholder="Ingresa tu contraseña"
                autoComplete="current-password"
                required
              />
            </div>

            <div className="login-recovery">
              <button
                type="button"
                onClick={() => setRecoveryMessage(
                  'La recuperación de contraseña estará disponible próximamente.'
                )}
              >
                ¿Olvidaste tu contraseña?
              </button>
            </div>

            {recoveryMessage && (
              <p className="login-info">
                {recoveryMessage}
              </p>
            )}

            {error && (
              <p className="login-error">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
            </button>

          </form>

          <div className="login-security-note">
            <span>🔒</span>
            Acceso seguro para personal docente autorizado.
          </div>

        </div>

        <footer className="login-form-footer">
          Aula Virtual · Plataforma educativa
        </footer>

      </section>

    </main>
  )
}

export default Login
