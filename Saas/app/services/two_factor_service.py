import pyotp
import qrcode
import io
import base64
import secrets
import hashlib
from sqlalchemy.orm import Session
from app.models.two_factor import TwoFactorAuth


def generate_secret():
    return pyotp.random_base32()


def generate_qr_code(email: str, secret: str):
    uri = pyotp.totp.TOTP(secret).provisioning_uri(
        name=email,
        issuer_name="YourPlatform"
    )

    qr = qrcode.make(uri)
    buffer = io.BytesIO()
    qr.save(buffer, format="PNG")

    return base64.b64encode(buffer.getvalue()).decode()


def generate_backup_codes():
    codes = [secrets.token_hex(4) for _ in range(5)]
    hashed = [hashlib.sha256(code.encode()).hexdigest() for code in codes]
    return codes, hashed


def enable_2fa(db: Session, user_id: int, email: str):
    secret = generate_secret()
    qr_base64 = generate_qr_code(email, secret)
    backup_plain, backup_hashed = generate_backup_codes()

    two_factor = db.query(TwoFactorAuth).filter_by(user_id=user_id).first()
    if not two_factor:
        two_factor = TwoFactorAuth(user_id=user_id)

    two_factor.secret = secret
    two_factor.is_enabled = False
    two_factor.backup_codes = ",".join(backup_hashed)

    db.add(two_factor)
    db.commit()
    db.refresh(two_factor)

    return {
        "secret": secret,
        "qr_code": qr_base64,
        "backup_codes": backup_plain
    }


def verify_2fa_code(secret: str, code: str):
    totp = pyotp.TOTP(secret)
    return totp.verify(code)


def verify_backup_code(two_factor: TwoFactorAuth, code: str, db: Session):
    hashed_input = hashlib.sha256(code.encode()).hexdigest()
    codes = two_factor.backup_codes.split(",")

    if hashed_input in codes:
        codes.remove(hashed_input)
        two_factor.backup_codes = ",".join(codes)
        db.commit()
        return True

    return False
