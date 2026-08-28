import { NextRequest, NextResponse } from 'next/server'
import nodemailer from 'nodemailer'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, phone, message } = body

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return NextResponse.json({ error: 'Name, email, and message are required.' }, { status: 400 })
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: 'Invalid email address.' }, { status: 400 })
    }

    const smtpUser = process.env.SMTP_USER
    const smtpPass = process.env.SMTP_PASS

    if (!smtpUser || !smtpPass) {
      console.log('Contact form (no SMTP configured):', { name, email, phone, message, timestamp: new Date().toISOString() })
      return NextResponse.json({ success: true, message: 'Thank you for your message. We will get back to you soon.' })
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: smtpUser, pass: smtpPass },
    })

    const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
        <h2 style="color:#4f46e5;border-bottom:2px solid #4f46e5;padding-bottom:8px">New Contact Form Submission</h2>
        <table style="width:100%;border-collapse:collapse">
          <tr><td style="padding:8px;font-weight:bold;color:#334155;width:120px">Name</td><td style="padding:8px;color:#0f172a">${name}</td></tr>
          <tr><td style="padding:8px;font-weight:bold;color:#334155">Email</td><td style="padding:8px;color:#0f172a"><a href="mailto:${email}">${email}</a></td></tr>
          ${phone ? `<tr><td style="padding:8px;font-weight:bold;color:#334155">Phone</td><td style="padding:8px;color:#0f172a">${phone}</td></tr>` : ''}
          <tr><td style="padding:8px;font-weight:bold;color:#334155;vertical-align:top">Message</td><td style="padding:8px;color:#0f172a;white-space:pre-wrap">${message}</td></tr>
        </table>
        <p style="color:#94a3b8;font-size:12px;margin-top:20px">Sent from softtechnews contact form</p>
      </div>
    `

    await transporter.sendMail({
      from: `=?UTF-8?B?${Buffer.from('Softtechnews Website').toString('base64')}?= <${smtpUser}>`,
      to: 'mali24121974@gmail.com',
      replyTo: email,
      subject: `=?UTF-8?B?${Buffer.from(`New message from ${name} — Softtechnews`).toString('base64')}?=`,
      html,
      text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone || 'N/A'}\nMessage:\n${message}`,
    })

    return NextResponse.json({ success: true, message: 'Thank you for your message. We will get back to you soon.' })
  } catch (error) {
    console.error('Contact form error:', error)
    return NextResponse.json({ error: 'Failed to send message. Please try again later.' }, { status: 500 })
  }
}
