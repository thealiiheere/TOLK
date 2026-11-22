"""/api/files: private uploads opened through a signed, short-lived link (see app/filelinks.py). No session needed."""
from typing import Literal

from fastapi import APIRouter, Depends, Query
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session as DbSession

from app import filelinks
from app.database import get_db
from app.i18n import ApiError
from app.models import Payment, TutorDocument
from app.uploads import CERTIFICATES, media_type, receipt_path, stored_path

router = APIRouter(prefix="/api/files", tags=["files"])


@router.get("/{kind}/{ident}")
def private_file(
    kind: Literal["certificate", "receipt"],
    ident: int,
    exp: int,
    sig: str = Query(max_length=128),
    db: DbSession = Depends(get_db),
):
    if not filelinks.valid(kind, ident, exp, sig):
        raise ApiError("file_link_expired", 403)
    if kind == "certificate":
        doc = db.get(TutorDocument, ident)
        path = stored_path(CERTIFICATES, doc.filename) if doc else None
    else:
        payment = db.get(Payment, ident)
        path = receipt_path(payment.receipt_filename) if payment else None
    if path is None:
        raise ApiError("document_not_found", 404)
    return FileResponse(
        path, media_type=media_type(path.name),
        filename=f"{kind}-{ident}{path.suffix}", content_disposition_type="inline",  # safe name, shown not saved
        headers={"Cache-Control": "private, no-store"},
    )
