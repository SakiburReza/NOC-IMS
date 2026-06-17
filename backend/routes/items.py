"""
Items Routes — /api/items
GET    /          → list all items (with optional ?category= filter)
POST   /          → create item (admin only)
GET    /<id>      → get single item
PUT    /<id>      → update item (admin only)
DELETE /<id>      → delete item (admin only)
"""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt
from extensions import db
from models import Item

items_bp = Blueprint("items", __name__)


def require_admin():
    claims = get_jwt()
    if claims.get("role") != "admin":
        return jsonify({"error": "Admin access required."}), 403
    return None


@items_bp.route("/", methods=["GET"])
@jwt_required()
def list_items():
    category = request.args.get("category")
    query = Item.query
    if category:
        query = query.filter_by(category=category)
    items = query.order_by(Item.category, Item.name).all()
    return jsonify({"items": [i.to_dict() for i in items]}), 200


@items_bp.route("/", methods=["POST"])
@jwt_required()
def create_item():
    err = require_admin()
    if err:
        return err

    data = request.get_json(silent=True) or {}
    name     = (data.get("name") or "").strip()
    category = (data.get("category") or "").strip()
    total    = int(data.get("total", 0))

    if not name or not category or total < 1:
        return jsonify({"error": "name, category, and total (≥1) are required."}), 400

    item = Item(
        name        = name,
        category    = category,
        description = (data.get("description") or "").strip(),
        total       = total,
        available   = total,
        damaged     = 0,
    )
    db.session.add(item)
    db.session.commit()
    return jsonify({"item": item.to_dict()}), 201


@items_bp.route("/<int:item_id>", methods=["GET"])
@jwt_required()
def get_item(item_id):
    item = Item.query.get_or_404(item_id)
    return jsonify({"item": item.to_dict()}), 200


@items_bp.route("/<int:item_id>", methods=["PUT"])
@jwt_required()
def update_item(item_id):
    err = require_admin()
    if err:
        return err

    item = Item.query.get_or_404(item_id)
    data = request.get_json(silent=True) or {}

    if "name"        in data: item.name        = data["name"].strip()
    if "category"    in data: item.category    = data["category"].strip()
    if "description" in data: item.description = data["description"].strip()
    if "total"       in data:
        new_total = int(data["total"])
        diff = new_total - item.total
        item.total     = new_total
        item.available = max(0, item.available + diff)

    db.session.commit()
    return jsonify({"item": item.to_dict()}), 200


@items_bp.route("/<int:item_id>", methods=["DELETE"])
@jwt_required()
def delete_item(item_id):
    err = require_admin()
    if err:
        return err

    item = Item.query.get_or_404(item_id)
    db.session.delete(item)
    db.session.commit()
    return jsonify({"message": "Item deleted."}), 200


@items_bp.route("/categories", methods=["GET"])
@jwt_required()
def list_categories():
    rows = db.session.query(Item.category).distinct().order_by(Item.category).all()
    return jsonify({"categories": [r[0] for r in rows]}), 200
