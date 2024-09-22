import { IEmailcontext } from '@/interfaces/email/IEmailcontext';
import nodemailer from 'nodemailer';

export const sendemail = async (data: IEmailcontext) => {

    try {
        const host = process.env.EMAIL_HOST;
        const email_port = process.env.EMAIL_PORT ? parseInt(process.env.EMAIL_PORT) : 587;
        const email_server_name = process.env.EMAIL_SERVER_NAME;
        const email_user = process.env.EMAIL_USER;
        const email_pass = process.env.EMAIL_PASS;

        let transporter = nodemailer.createTransport({
            host: host,
            port: email_port,
            secure: false,
            tls: {
                servername: email_server_name
            },
            auth: {
                user: email_user,
                pass: email_pass
            }
        })

        let info = await transporter.sendMail({
            from: email_user,
            to: data.to,
            subject: data.subject,
            text: data.text,
            html: data.html
        })

        return { status: 200, message: 'Email sent' }
    } catch (e: any) {
        console.error('Error send mail:', e)
        return { status: 500, message: `Error send mail : ${e.message ?? 'no error message'}` }
    }
}