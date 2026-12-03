import base64
import hashlib
import hmac
import json
import urllib.error
import urllib.request
import uuid
from fastapi import APIRouter, HTTPException
from app.config import RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET
from app.db.sqlite import db_session
from app.schemas import DonationOrderCreate, DonationVerify
from app.utils.logger import get_logger

router = APIRouter()
logger = get_logger("donations")
RAZORPAY_ORDERS_URL = "https://api.razorpay.com/v1/orders"


def _create_razorpay_order(amount_paise: int, receipt: str, notes: dict) -> dict:
    """Create a Razorpay order via the Orders REST API using Basic auth."""
    credentials = f"{RAZORPAY_KEY_ID}:{RAZORPAY_KEY_SECRET}".encode("utf-8")
    auth_header = base64.b64encode(credentials).decode("ascii")
    body = json.dumps({
        "amount": amount_paise,
        "currency": "INR",
        "receipt": receipt,
        "notes": notes,
    }).encode("utf-8")

    req = urllib.request.Request(
        RAZORPAY_ORDERS_URL,
        data=body,
        method="POST",
        headers={
            "Authorization": f"Basic {auth_header}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
    )

    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8", errors="ignore")
        logger.error(f"Razorpay order creation HTTP {e.code}: {err_body}")
        raise HTTPException(status_code=502, detail="Failed to create Razorpay order.")
    except Exception as e:
        logger.error(f"Razorpay order creation error: {e}")
        raise HTTPException(status_code=502, detail="Unable to reach Razorpay API.")


@router.get("/donations/config")
def get_donation_config():
    """Return public Razorpay configuration and verified donation stats."""
    enabled = bool(RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET)
    with db_session() as conn:
        stats_row = conn.execute(
            "SELECT COUNT(*) AS cnt, COALESCE(SUM(amount_paise), 0) AS total_paise FROM donations WHERE status='paid'"
        ).fetchone()

        recent_rows = conn.execute(
            """
            SELECT supporter_name, amount_paise, message, created_at
            FROM donations
            WHERE status='paid'
            ORDER BY created_at DESC
            LIMIT 5
            """
        ).fetchall()

    return {
        "enabled": enabled,
        "key_id": RAZORPAY_KEY_ID if enabled else "",
        "currency": "INR",
        "stats": {
            "total_donations": stats_row["cnt"] if stats_row else 0,
            "total_amount_inr": int((stats_row["total_paise"] if stats_row else 0) // 100),
            "recent": [
                {
                    "supporter_name": r["supporter_name"] or "Anonymous",
                    "amount_inr": int(r["amount_paise"] // 100),
                    "message": r["message"] or "",
                    "created_at": r["created_at"],
                }
                for r in recent_rows
            ],
        },
    }


@router.post("/donations/order")
def create_donation_order(payload: DonationOrderCreate):
    """Create a Razorpay order for a 'Buy Me a Server' donation."""
    if not RAZORPAY_KEY_ID or not RAZORPAY_KEY_SECRET:
        raise HTTPException(status_code=503, detail="Razorpay credentials are not configured.")

    donation_id = str(uuid.uuid4())[:12]
    amount_paise = payload.amount_inr * 100
    supporter_name = (payload.supporter_name or "").strip() or "Anonymous"
    message = (payload.message or "").strip()

    order = _create_razorpay_order(
        amount_paise=amount_paise,
        receipt=f"srv_{donation_id}",
        notes={
            "purpose": "buy_me_a_server",
            "supporter_name": supporter_name,
            "message": message[:120],
        },
    )
    order_id = order["id"]

    with db_session() as conn:
        conn.execute(
            """
            INSERT INTO donations (id, order_id, amount_paise, currency, supporter_name, message, status)
            VALUES (?, ?, ?, 'INR', ?, ?, 'created')
            """,
            (donation_id, order_id, amount_paise, supporter_name, message),
        )

    logger.info(f"Created donation order {order_id} for INR {payload.amount_inr}")
    return {
        "donation_id": donation_id,
        "order_id": order_id,
        "amount_paise": amount_paise,
        "currency": "INR",
        "key_id": RAZORPAY_KEY_ID,
    }


@router.post("/donations/verify")
def verify_donation_payment(payload: DonationVerify):
    """Verify Razorpay payment signature and mark the donation as paid."""
    if not RAZORPAY_KEY_SECRET:
        raise HTTPException(status_code=503, detail="Razorpay credentials are not configured.")

    with db_session() as conn:
        row = conn.execute("SELECT * FROM donations WHERE order_id=?", (payload.razorpay_order_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Donation order not found.")

        signed_payload = f"{payload.razorpay_order_id}|{payload.razorpay_payment_id}".encode("utf-8")
        expected_sig = hmac.new(
            RAZORPAY_KEY_SECRET.encode("utf-8"),
            signed_payload,
            hashlib.sha256,
        ).hexdigest()

        if not hmac.compare_digest(expected_sig, payload.razorpay_signature):
            conn.execute(
                "UPDATE donations SET status='failed', payment_id=? WHERE order_id=?",
                (payload.razorpay_payment_id, payload.razorpay_order_id),
            )
            logger.warning(f"Invalid Razorpay signature for order {payload.razorpay_order_id}")
            raise HTTPException(status_code=400, detail="Payment signature verification failed.")

        conn.execute(
            "UPDATE donations SET status='paid', payment_id=? WHERE order_id=?",
            (payload.razorpay_payment_id, payload.razorpay_order_id),
        )

    logger.info(f"Verified donation payment {payload.razorpay_payment_id} for order {payload.razorpay_order_id}")
    return {
        "verified": True,
        "order_id": payload.razorpay_order_id,
        "payment_id": payload.razorpay_payment_id,
        "amount_paise": row["amount_paise"],
        "amount_inr": int(row["amount_paise"] // 100),
        "supporter_name": row["supporter_name"] or "Anonymous",
        "message": row["message"] or "",
    }
