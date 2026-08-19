// middleware.ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
  console.log('🔍 MIDDLEWARE - Rota:', req.nextUrl.pathname)
  
  const res = NextResponse.next()
  
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return req.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            req.cookies.set(name, value)
          )
          cookiesToSet.forEach(({ name, value, options }) =>
            res.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { session } } = await supabase.auth.getSession()
  
  console.log('🔍 MIDDLEWARE - Session:', session ? 'EXISTE' : 'NÃO EXISTE')
  console.log('🔍 MIDDLEWARE - User ID:', session?.user?.id)

  const isAuthPage = req.nextUrl.pathname === '/login'
  
  const isAdminRoute = 
    req.nextUrl.pathname === '/' ||
    req.nextUrl.pathname.startsWith('/dashboard') ||
    req.nextUrl.pathname.startsWith('/categorias') ||
    req.nextUrl.pathname.startsWith('/usuarios') ||
    req.nextUrl.pathname.startsWith('/prestadores') ||
    req.nextUrl.pathname.startsWith('/solicitacoes') ||
    req.nextUrl.pathname.startsWith('/denuncias') ||
    req.nextUrl.pathname.startsWith('/planos') ||
    req.nextUrl.pathname.startsWith('/financeiro') ||
    req.nextUrl.pathname.startsWith('/relatorios') ||
    req.nextUrl.pathname.startsWith('/admin')

  // Se não está logado e tenta acessar uma rota protegida
  if (!session && isAdminRoute) {
    console.log('🚫 MIDDLEWARE - Redirecionando para login (sem sessão)')
    const redirectUrl = new URL('/login', req.url)
    redirectUrl.searchParams.set('redirectedFrom', req.nextUrl.pathname)
    return NextResponse.redirect(redirectUrl)
  }

  // Se está logado e tenta acessar /login, redireciona para o dashboard
  if (session && isAuthPage) {
    console.log('🔄 MIDDLEWARE - Redirecionando /login -> /dashboard')
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  // Verifica se o usuário é admin
  if (session && isAdminRoute) {
    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .single()

      console.log('🔍 MIDDLEWARE - Profile:', profile)

      if (profile?.role !== 'admin') {
        console.log('🚫 MIDDLEWARE - Usuário não é admin')
        return NextResponse.redirect(new URL('/acesso-negado', req.url))
      }
      
      console.log('✅ MIDDLEWARE - Usuário é admin, liberando acesso')
    } catch (error) {
      console.error('❌ MIDDLEWARE - Erro ao verificar perfil:', error)
      return NextResponse.redirect(new URL('/login', req.url))
    }
  }

  return res
}

export const config = {
  matcher: [
    '/',
    '/login',
    '/acesso-negado',
    '/dashboard/:path*',
    '/categorias/:path*',
    '/usuarios/:path*',
    '/prestadores/:path*',
    '/solicitacoes/:path*',
    '/denuncias/:path*',
    '/planos/:path*',
    '/financeiro/:path*',
    '/relatorios/:path*',
    '/admin/:path*',
  ],
}