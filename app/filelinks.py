"""Short-lived signed links to private uploads (teacher certificates, payment receipts) for the admin viewer.

Why not the bearer-token endpoints: Telegram's WebView doesn't reliably show blob: URLs, and when a PDF is opened in
the phone's browser (Telegram.WebApp.openLink) there is no token to send. So the admin list answers carry one link per
file instead. A link names exactly one file, expires after LINK_TTL, and is an HMAC with a key derived from the bot
token (a new token voids all links). Never put a session token in a URL instead.
"""
import hashlib
import hmac
import secrets
import time

from app.config import settings

LINK_TTL = 2 * 3600  # long enough for an admin to work through the list without reloading
KINDS = ("certificate", "receipt")

# Without a bot token (local dev) a random key still works, only links don't survive a restart.
_KEY = hmac.new(
    b"tolk-file-links", (settings.telegram_bot_token or secrets.token_hex(32)).encode(), hashlib.sha256
).digest()


def _sig(kind: str, ident: int, exp: int) -> str:
    return hmac.new(_KEY, f"{kind}:{ident}:{exp}".encode(), hashlib.sha256).hexdigest()


def signed_url(kind: str, ident: int, now: float | None = None) -> str:
    exp = int(now if now is not None else time.time()) + LINK_TTL
    return f"/api/files/{kind}/{ident}?exp={exp}&sig={_sig(kind, ident, exp)}"


def valid(kind: str, ident: int, exp: int, sig: str, now: float | None = None) -> bool:
    now = now if now is not None else time.time()
    return now < exp <= now + LINK_TTL + 60 and hmac.compare_digest(_sig(kind, ident, exp), sig)
