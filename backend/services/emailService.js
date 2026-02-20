const nodemailer = require('nodemailer');

const createTransporter = () => {
    const user = process.env.EMAIL_USER;
    const pass = process.env.EMAIL_PASS;
    const host = process.env.EMAIL_HOST || 'smtp-relay.brevo.com';
    const port = parseInt(process.env.EMAIL_PORT || '587');

    if (!user || !pass) {
        console.warn('Email credentials not configured. Set EMAIL_USER and EMAIL_PASS in .env');
        return null;
    }

    return nodemailer.createTransport({
        host,
        port,
        secure: false,
        auth: { user, pass }
    });
};

const sendReportEmail = async (to, projectTitle, pdfBuffer) => {
    const transporter = createTransporter();
    if (!transporter) {
        console.warn('Skipping email send — no SMTP credentials configured');
        return { sent: false, reason: 'No email credentials' };
    }

    const mailOptions = {
        from: `"ClimX-X Reports" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
        to,
        subject: `🌍 ClimX-X Report: ${projectTitle}`,
        html: `
            <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #000; color: #fff; padding: 40px; border-radius: 16px;">
                <h1 style="font-size: 24px; font-weight: 900; letter-spacing: -0.5px; margin-bottom: 8px;">ClimX-X</h1>
                <p style="font-size: 12px; color: #666; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 30px;">Climate Resilience Intelligence</p>
                <hr style="border: none; border-top: 1px solid #222; margin: 20px 0;" />
                <h2 style="font-size: 18px; font-weight: 700;">${projectTitle}</h2>
                <p style="font-size: 14px; color: #aaa; line-height: 1.6;">
                    Your AI-powered climate resilience report has been generated successfully. 
                    The full PDF report is attached to this email.
                </p>
                <p style="font-size: 11px; color: #555; margin-top: 30px; text-transform: uppercase; letter-spacing: 1px;">
                    Powered by Kimi K2.5 Resilience Engine
                </p>
            </div>
        `,
        attachments: [
            {
                filename: `${projectTitle.replace(/[^a-zA-Z0-9]/g, '_')}_Report.pdf`,
                content: pdfBuffer,
                contentType: 'application/pdf'
            }
        ]
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('Report email sent:', info.messageId);
        return { sent: true, messageId: info.messageId };
    } catch (err) {
        console.error('Email send failed:', err);
        return { sent: false, reason: err.message };
    }
};

module.exports = { sendReportEmail };
