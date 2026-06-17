"""
Reports Routes — /api/reports  (Admin only)
GET /summary       → dashboard counts
GET /by-item       → usage stats per item
GET /by-user       → activity stats per user
GET /by-category   → totals per category
"""

from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt
from sqlalchemy import func
from extensions import db
from models import Item, Log, User

reports_bp = Blueprint("reports", __name__)


def admin_only():
    if get_jwt().get("role") != "admin":
        return jsonify({"error": "Admin access required."}), 403
    return None


@reports_bp.route("/summary", methods=["GET"])
@jwt_required()
def summary():
    items = Item.query.all()
    return jsonify({
        "total_skus":       len(items),
        "total_units":      sum(i.total     for i in items),
        "total_available":  sum(i.available for i in items),
        "total_in_use":     sum(i.in_use    for i in items),
        "total_damaged":    sum(i.damaged   for i in items),
        "total_log_entries": Log.query.count(),
        "total_users":      User.query.filter_by(active=True).count(),
    }), 200


@reports_bp.route("/by-item", methods=["GET"])
@jwt_required()
def by_item():
    err = admin_only()
    if err: return err

    rows = (
        db.session.query(
            Log.item_id,
            func.count(Log.id).label("transactions"),
            func.sum(func.case((Log.action == "use",    Log.qty), else_=0)).label("qty_used"),
            func.sum(func.case((Log.action == "return", Log.qty), else_=0)).label("qty_returned"),
            func.sum(func.case((Log.action == "damaged",Log.qty), else_=0)).label("qty_damaged"),
        )
        .group_by(Log.item_id)
        .all()
    )

    items = {i.id: i for i in Item.query.all()}
    result = []
    for r in rows:
        item = items.get(r.item_id)
        if not item: continue
        result.append({
            "item_id":      r.item_id,
            "item_name":    item.name,
            "category":     item.category,
            "total":        item.total,
            "available":    item.available,
            "in_use":       item.in_use,
            "damaged":      item.damaged,
            "util_pct":     round(((item.total - item.available) / item.total) * 100, 1) if item.total else 0,
            "transactions": r.transactions,
            "qty_used":     r.qty_used     or 0,
            "qty_returned": r.qty_returned or 0,
            "qty_damaged":  r.qty_damaged  or 0,
        })
    result.sort(key=lambda x: x["transactions"], reverse=True)
    return jsonify({"items": result}), 200


@reports_bp.route("/by-user", methods=["GET"])
@jwt_required()
def by_user():
    err = admin_only()
    if err: return err

    rows = (
        db.session.query(
            Log.user_id,
            func.count(Log.id).label("transactions"),
            func.sum(func.case((Log.action == "use",     1), else_=0)).label("uses"),
            func.sum(func.case((Log.action == "return",  1), else_=0)).label("returns"),
            func.sum(func.case((Log.action == "damaged", 1), else_=0)).label("damaged"),
        )
        .group_by(Log.user_id)
        .all()
    )

    users = {u.id: u for u in User.query.all()}
    result = []
    for r in rows:
        u = users.get(r.user_id)
        if not u: continue
        result.append({
            "user_id":      r.user_id,
            "user_name":    u.name,
            "phone":        u.phone,
            "transactions": r.transactions,
            "uses":         r.uses,
            "returns":      r.returns,
            "damaged":      r.damaged,
        })
    result.sort(key=lambda x: x["transactions"], reverse=True)
    return jsonify({"users": result}), 200


@reports_bp.route("/by-category", methods=["GET"])
@jwt_required()
def by_category():
    err = admin_only()
    if err: return err

    rows = (
        db.session.query(
            Item.category,
            func.count(Item.id).label("skus"),
            func.sum(Item.total).label("total"),
            func.sum(Item.available).label("available"),
            func.sum(Item.damaged).label("damaged"),
        )
        .group_by(Item.category)
        .order_by(Item.category)
        .all()
    )

    result = [{
        "category":  r.category,
        "skus":      r.skus,
        "total":     r.total,
        "available": r.available,
        "damaged":   r.damaged,
        "in_use":    r.total - r.available - r.damaged,
    } for r in rows]

    return jsonify({"categories": result}), 200
