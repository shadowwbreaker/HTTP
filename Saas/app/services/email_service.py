import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart


SMTP_HOST = os.getenv("SMTP_HOST")
SMTP_PORT = int(os.getenv("SMTP_PORT", 587))
SMTP_USER = os.getenv("SMTP_USER")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD")
FRONTEND_URL = os.getenv("FRONTEND_URL")


class EmailService:

    @staticmethod
    def send_email(to_email: str, subject: str, html_content: str):
        msg = MIMEMultipart()
        msg["From"] = SMTP_USER
        msg["To"] = to_email
        msg["Subject"] = subject

        msg.attach(MIMEText(html_content, "html"))

        server = smtplib.SMTP(SMTP_HOST, SMTP_PORT)
        server.starttls()
        server.login(SMTP_USER, SMTP_PASSWORD)
        server.send_message(msg)
        server.quit()

    @staticmethod
    def send_password_reset_email(email: str, token: str):
        reset_link = f"{FRONTEND_URL}/reset-password?token={token}"

        html = f"""
        <h2>Password Reset</h2>
        <p>Click below to reset your password:</p>
        <a href="{reset_link}">{reset_link}</a>
        <p>This link expires in 30 minutes.</p>
        """

        EmailService.send_email(email, "Password Reset", html)

    @staticmethod
    def send_email_verification(email: str, token: str):
        verify_link = f"{FRONTEND_URL}/verify-email?token={token}"

        html = f"""
        <h2>Email Verification</h2>
        <p>Click below to verify your email:</p>
        <a href="{verify_link}">{verify_link}</a>
        <p>This link expires in 24 hours.</p>
        """

        EmailService.send_email(email, "Verify Your Email", html)
