// app/login/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import { Mail, Lock, AlertCircle } from 'lucide-react'
import Image from 'next/image'

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isVisible, setIsVisible] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
      setIsVisible(true)
    }, 2000)

    return () => clearTimeout(timer)
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      if (!supabase) {
        throw new Error('Supabase não configurado')
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      if (data.user) {
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .maybeSingle()

        if (profileError) {
          console.error('Erro ao buscar perfil:', profileError)
          setError('Erro ao verificar permissões')
          return
        }

        if (!profile) {
          setError('Perfil não encontrado')
          return
        }

        if (profile.role !== 'admin') {
          await supabase.auth.signOut()
          setError(`Acesso negado. Seu perfil é "${profile.role}". Apenas administradores podem acessar.`)
          return
        }

        window.location.href = '/dashboard'
      }
    } catch (error: any) {
      console.error('Erro no login:', error)
      setError(error.message || 'Erro ao fazer login')
    } finally {
      setLoading(false)
    }
  }

  // Tela de Loading
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
            <div className="h-32 w-32 flex items-center justify-center">
              <Image 
                src="/logo-servja.png" 
                alt="SERVJA" 
                width={250} 
                height={250}
                className="object-contain animate-pulse"
              />
            </div>
            <div className="absolute -inset-4 rounded-full border-2 border-transparent border-t-[#FBBF24] animate-spin" />
            <div className="absolute -inset-6 rounded-full border-2 border-transparent border-b-[#F59E0B] animate-spin-slow" />
          </div>
          
          <div className="flex flex-col items-center gap-2">
           
            <div className="flex items-center gap-2 mt-2">
              <div className="w-2 h-2 bg-[#F59E0B] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 bg-[#FBBF24] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 bg-[#F59E0B] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        </div>

        <style jsx>{`
          @keyframes spin-slow {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          .animate-spin-slow {
            animation: spin-slow 3s linear infinite;
          }
        `}</style>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex">
      {/* Lado Esquerdo - Banner com fundo branco */}
      <div className="hidden lg:flex lg:w-1/2 bg-white relative overflow-hidden">
        {/* Conteúdo do Banner - Logo GRANDE */}
        <div className="relative z-10 flex flex-col justify-center items-center w-full px-12 text-center">
          <Image 
            src="/logo-servja.png" 
            alt="SERVJA" 
            width={320} 
            height={320}
            className="object-contain mx-auto"
            priority
          />
          
      
        </div>
      </div>

      {/* Linha divisória */}
      <div className="hidden lg:block w-px bg-gray-200" />

      {/* Lado Direito - Formulário com fundo cinza */}
      <div className="flex-1 flex items-center justify-center bg-gray-50 p-8">
        <div className="w-full max-w-md">
          <div 
            className={`transition-all duration-700 transform ${
              isVisible ? 'translate-y-0 opacity-100' : '-translate-y-10 opacity-0'
            }`}
          >
            {/* Logo mobile */}
            

            {/* Card de Login */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                <div className="lg:hidden flex flex-col items-center gap-3 mb-8">
              <Image 
                src="/logo-servja.png" 
                alt="SERVJA" 
                width={130} 
                height={130}
                className="object-contain"
              />
              {/* <h1 className="text-2xl font-bold text-slate-800">
                <span className="text-[#FBBF24]">SERV</span><span className="text-[#F59E0B]">JA</span>
              </h1>
              <p className="text-slate-500 text-sm">Painel do Administrador</p> */}
            </div>
              <div className="mb-6">
                <h2 className="text-2xl font-semibold text-slate-800">
                  Bem-vindo de volta
                </h2>
                <p className="text-slate-500 text-sm mt-1">
                  Acesse o painel administrativo
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
                    E-mail
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail size={18} className="text-slate-400 group-focus-within:text-[#F59E0B] transition-colors" />
                    </div>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/30 focus:border-[#F59E0B] transition-all duration-200"
                      placeholder="admin@servja.com"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Senha
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock size={18} className="text-slate-400 group-focus-within:text-[#F59E0B] transition-colors" />
                    </div>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/30 focus:border-[#F59E0B] transition-all duration-200"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm animate-shake">
                    <AlertCircle size={16} className="shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] hover:from-[#D97706] hover:to-[#F59E0B] text-slate-800 font-bold rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-[#F59E0B]/25 hover:shadow-[#F59E0B]/40"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-slate-800" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Entrando...
                    </>
                  ) : (
                    'Entrar no Painel'
                  )}
                </button>
              </form>
            </div>

            <p className="text-center text-slate-400 text-xs mt-6">
              © 2026 SERVJA. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-10px); }
          40% { transform: translateX(10px); }
          60% { transform: translateX(-5px); }
          80% { transform: translateX(5px); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  )
}