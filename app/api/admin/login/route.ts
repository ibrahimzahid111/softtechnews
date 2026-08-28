import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json()

    const validUser = process.env.ADMIN_USER
    const validPass = process.env.ADMIN_PASS

    if (!validUser || !validPass) {
      return NextResponse.json({ error: 'Server auth not configured' }, { status: 500 })
    }

    if (username === validUser && password === validPass) {
      const response = NextResponse.json({ success: true })
      response.cookies.set('stn-admin-session', 'active', {
        path: '/',
        maxAge: 86400,
        sameSite: 'lax',
        httpOnly: true,
      })
      return response
    }

    return NextResponse.json({ error: 'Incorrect username or password.' }, { status: 401 })
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}
