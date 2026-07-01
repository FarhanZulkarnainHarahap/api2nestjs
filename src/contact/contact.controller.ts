import { BadRequestException, Body, Controller, Post } from '@nestjs/common';
import { Resend } from 'resend';
import { PrismaService } from '../common/prisma.service';

@Controller('api/contact')
export class ContactController {
  constructor(private readonly prisma: PrismaService) {}

  @Post()
  async send(
    @Body() body: { name?: string; email?: string; message?: string },
  ) {
    const { name, email, message } = body;
    if (!name || !email || !message) {
      throw new BadRequestException('Isi semua kolom!');
    }

    await this.prisma.client.contact.create({
      data: { name, email, message },
    });

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      return {
        success: true,
        message: 'Pesan tersimpan. Email delivery is not configured.',
      };
    }

    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: `${name} <onboarding@resend.dev>`,
      to:
        process.env.CONTACT_TO_EMAIL ?? 'farhanzulkarnaenhrp@gmail.com',
      replyTo: email,
      subject: `New portfolio inquiry from ${name}`,
      html: `
        <h2>New portfolio inquiry</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p>${escapeHtml(message).replace(/\n/g, '<br />')}</p>
      `,
    });

    if (error) throw new BadRequestException(error);
    return { success: true, message: 'Pesan terkirim via Resend!', id: data?.id };
  }
}

const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;',
      })[character] ?? character,
  );
