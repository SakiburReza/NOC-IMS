"""
Logs Routes — /api/logs
GET  /           → list logs (filterable: ?item_id= &user_id= &action= &limit=)
POST /           → create a new log entry (updates item stock automatically)
GET  /item/<id>  → logs for a specific item
GET  /user/<id>  → logs by a specific user (admin or self)
"""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt, get_jwt_identity
from extensions import db
from models import Log, Item

logs_bp = Blueprint("logs", __name__)

VALID_ACTIONS  = {"use", "return", "damaged"}
VALID_STATUSES = {"in-use", "available", "damaged"}


@logs_bp.route("/", methods=["GET"])
@jwt_required()
def list_logs():
    q = Log.query

    item_id = request.args.get("item_id", type=int)
    user_id = request.args.get("user_id", type=int)
    action  = request.args.get("action")
    limit   = request.args.get("limit", 200, type=int)

    if item_id: q = q.filter_by(item_id=item_id)
    if user_id: q = q.filter_by(user_id=user_id)
    if action and action in VALID_ACTIONS:
        q = q.filter_by(action=action)

    logs = q.order_by(Log.timestamp.desc()).limit(limit).all()
    return jsonify({"logs": [l.to_dict() for l in logs]}), 200


@logs_bp.route("/", methods=["POST"])
@jwt_required()
def create_log():
    data    = request.get_json(silent=True) or {}
    claims  = get_jwt()
    user_id = int(get_jwt_identity())

    item_id = data.get("item_id")
    action  = (data.get("action") or "").lower()
    qty     = int(data.get("qty", 1))
    status  = (data.get("status") or "").lower()
    comment = (data.get("comment") or "").strip()

    # ── Validation ────────────────────────────────────────────────────────────
    if not item_id:
        return jsonify({"error": "item_id is required."}), 400
    if action not in VALID_ACTIONS:
        return jsonify({"error": f"action must be one of: {VALID_ACTIONS}"}), 400
    if status not in VALID_STATUSES:
        return jsonify({"error": f"status must be one of: {VALID_STATUSES}"}), 400
    if qty < 1:
        return jsonify({"error": "qty must be ≥ 1."}), 400
    if not comment:
        return jsonify({"error": "A comment/reason is required."}), 400

    item = Item.query.get(item_id)
    if not item:
        return jsonify({"error": "Item not found."}), 404

    # ── Apply stock changes ───────────────────────────────────────────────────
    if action == "use":
        if qty > item.available:
            return jsonify({"error": f"Only {item.available} units available."}), 409
        item.available -= qty

    elif action == "return":
        item.available = min(item.total, item.available + qty)

    elif action == "damaged":
        # Mark qty as damaged; subtract from available if still available
        can_mark = min(qty, item.available)
        item.available -= can_mark
        item.damaged   = min(item.total, item.damaged + qty)

    # ── Save log ──────────────────────────────────────────────────────────────
    log = Log(
        item_id = item_id,
        user_id = user_id,
        action  = action,
        qty     = qty,
        status  = status,
        comment = comment,
    )
    db.session.add(log)
    db.session.commit()

    return jsonify({
        "log":  log.to_dict(),
        "item": item.to_dict(),   # return updated item counts
    }), 201


@logs_bp.route("/item/<int:item_id>", methods=["GET"])
@jwt_required()
def logs_for_item(item_id):
    logs = Log.query.filter_by(item_id=item_id).order_by(Log.timestamp.desc()).all()
    return jsonify({"logs": [l.to_dict() for l in logs]}), 200


@logs_bp.route("/user/<int:uid>", methods=["GET"])
@jwt_required()
def logs_for_user(uid):
    claims   = get_jwt()
    self_id  = int(get_jwt_identity())
    # Users can only see their own logs; admins can see anyone's
    if claims.get("role") != "admin" and self_id != uid:
        return jsonify({"error": "Forbidden."}), 403

    logs = Log.query.filter_by(user_id=uid).order_by(Log.timestamp.desc()).all()
    return jsonify({"logs": [l.to_dict() for l in logs]}), 200
