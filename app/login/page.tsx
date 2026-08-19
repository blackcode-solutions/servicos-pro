

// app/login/page.tsx
'use client'

import { Suspense } from 'react'
import LoginForm from './LoginForm'

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-navy-900">
        <div className="animate-pulse text-white">Carregando...</div>
      </div>
    }>
      <LoginForm />
    </Suspense>
  )
}