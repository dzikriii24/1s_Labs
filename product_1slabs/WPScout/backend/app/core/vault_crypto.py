import base64
import hashlib
import os
import secrets
import string
from typing import Optional
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF

from app.core.config import settings


def _get_vault_key() -> bytes:
    """
    Retrieves a 256-bit (32-byte) key for AES-256-GCM authenticated encryption
    from WPSCOUT_VAULT_KEY environment variable (or HKDF fallback derived from JWT_SECRET_KEY).
    """
    raw_key = (settings.WPSCOUT_VAULT_KEY or "").strip()
    if raw_key:
        try:
            decoded = bytes.fromhex(raw_key)
            if len(decoded) == 32:
                return decoded
        except ValueError:
            pass
        material = raw_key.encode("utf-8")
    else:
        material = (settings.JWT_SECRET_KEY or "wpscout-1slabs-default-dev-material").encode("utf-8")

    hkdf = HKDF(
        algorithm=hashes.SHA256(),
        length=32,
        salt=b"1slabs-wpscout-vault-salt-2026",
        info=b"wpscout-credential-vault-aes256gcm-v1",
    )
    return hkdf.derive(material)


def encrypt_secret(plaintext: str, aad: Optional[str] = None) -> str:
    """
    Encrypts a secret at rest using AES-256-GCM authenticated encryption.
    Format: v1:<base64_nonce>:<base64_ciphertext_with_tag>
    """
    if not plaintext:
        raise ValueError("Cannot encrypt empty secret.")
    key = _get_vault_key()
    aesgcm = AESGCM(key)
    nonce = os.urandom(12)
    aad_bytes = aad.encode("utf-8") if aad else b""
    ciphertext = aesgcm.encrypt(nonce, plaintext.encode("utf-8"), aad_bytes)
    return (
        "v1:"
        + base64.urlsafe_b64encode(nonce).decode("ascii")
        + ":"
        + base64.urlsafe_b64encode(ciphertext).decode("ascii")
    )


def decrypt_secret(token: str, aad: Optional[str] = None) -> str:
    """
    Decrypts an AES-256-GCM encrypted secret token.
    Raises ValueError if authentication tag verification fails.
    """
    if not token or not token.startswith("v1:"):
        raise ValueError("Invalid encrypted secret format.")
    parts = token.split(":", 2)
    if len(parts) != 3:
        raise ValueError("Malformed encrypted secret envelope.")
    nonce = base64.urlsafe_b64decode(parts[1].encode("ascii"))
    ciphertext = base64.urlsafe_b64decode(parts[2].encode("ascii"))
    key = _get_vault_key()
    aesgcm = AESGCM(key)
    aad_bytes = aad.encode("utf-8") if aad else b""
    plaintext_bytes = aesgcm.decrypt(nonce, ciphertext, aad_bytes)
    return plaintext_bytes.decode("utf-8")


def generate_secure_password(length: int = 20) -> str:
    """
    Generates a cryptographically secure random password using Python's CSPRNG (`secrets`).
    Ensures uppercase, lowercase, digits, and safe special characters.
    """
    safe_length = max(14, min(64, length))
    upper = string.ascii_uppercase
    lower = string.ascii_lowercase
    digits = string.digits
    symbols = "!@#$%^&*-_=+"
    all_chars = upper + lower + digits + symbols

    chars = [
        secrets.choice(upper),
        secrets.choice(lower),
        secrets.choice(digits),
        secrets.choice(symbols),
    ]
    chars.extend(secrets.choice(all_chars) for _ in range(safe_length - 4))
    secrets.SystemRandom().shuffle(chars)
    return "".join(chars)


def hash_non_sensitive_fingerprint(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()[:12]

