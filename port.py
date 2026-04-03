"""
================================================================
PORTFOLIO — port.py  (optional Python backend)
================================================================
USE THIS if you don't want to use Formspree / EmailJS.

SETUP:
  1. pip install flask flask-cors
  2. Fill in your Gmail credentials below (use an App Password, not your real password)
     https://myaccount.google.com/apppasswords
  3. Run:  python server.py
  4. In main.js change FORM_ENDPOINT to:  http://localhost:5000/send
     (or your server's URL when deployed)

DEPLOY:  Works on Render, Railway, Heroku (free tiers available).
================================================================
"""

import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# ✏️ EDIT THESE
SMTP_HOST      = "smtp.gmail.com"
SMTP_PORT      = 587
SENDER_EMAIL   = "akash.connect60@gmail.com"
SENDER_PASS    = "your_app_password_here"
RECEIVER_EMAIL = "akash.connect60@gmail.com"

# ── THIS IS THE MISSING PART ────────────────────
@app.route('/')
def index():
    return render_template('index.html')
# ────────────────────────────────────────────────

@app.route("/send", methods=["POST"])
def send_email():
    try:
        data    = request.get_json()
        name    = data.get("name", "").strip()
        email   = data.get("email", "").strip()
        subject = data.get("subject", "").strip()
        message = data.get("message", "").strip()

        if not all([name, email, subject, message]):
            return jsonify({"error": "All fields are required"}), 400

        msg = MIMEMultipart("alternative")
        msg["Subject"]  = f"Portfolio Contact: {subject}"
        msg["From"]     = SENDER_EMAIL
        msg["To"]       = RECEIVER_EMAIL
        msg["Reply-To"] = email

        html_body = f"""
        <html><body style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;">
          <h2 style="color:#4A2DFF;">New Portfolio Message</h2>
          <table style="width:100%;border-collapse:collapse;">
            <tr><td style="padding:8px 0;color:#888;font-size:13px;width:100px;">From</td>
                <td style="padding:8px 0;font-weight:600;">{name} &lt;{email}&gt;</td></tr>
            <tr><td style="padding:8px 0;color:#888;font-size:13px;">Subject</td>
                <td style="padding:8px 0;">{subject}</td></tr>
          </table>
          <hr style="border:none;border-top:1px solid #eee;margin:16px 0;"/>
          <p style="line-height:1.7;white-space:pre-wrap;">{message}</p>
        </body></html>
        """
        msg.attach(MIMEText(html_body, "html"))

        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
            server.starttls()
            server.login(SENDER_EMAIL, SENDER_PASS)
            server.sendmail(SENDER_EMAIL, RECEIVER_EMAIL, msg.as_string())

        return jsonify({"ok": True}), 200

    except Exception as e:
        print(f"Error sending email: {e}")
        return jsonify({"error": "Failed to send email"}), 500


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"}), 200


if __name__ == "__main__":
    print("Portfolio running on http://127.0.0.1:5000")
    app.run(debug=True, port=5000)