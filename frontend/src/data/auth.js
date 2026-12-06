import { putUser } from './users.js'
import { syncUserEnvironment } from './userSync.js'
import { getApiBaseUrl } from '../utils/env.js'

const API = getApiBaseUrl()

export async function login(email, password) {
  const res = await fetch(`${API}/users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  if (!res.ok) throw new Error('El mail o la contraseña ingresados son incorrectos')

  const { usuario, token } = await res.json()
  localStorage.setItem('token', token)
  localStorage.setItem('currentUserId', usuario.id)
  await putUser({ _id: usuario.id, ...usuario })
  await syncUserEnvironment(usuario.id)
  return usuario
}

export function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('currentUserId')
}

export function getToken() {
  return localStorage.getItem('token')
}

export function getCurrentUserId() {
  return localStorage.getItem('currentUserId')
}
