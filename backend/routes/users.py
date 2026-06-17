"""
Users Routes — /api/users  (Admin only except GET /me)
GET    /          → list all users
POST   /          → create user
PUT    /<id>      → update user (name, role, active)
PUT    /<id>/password  → reset password
DELETE /<id>      → delete user
"""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt, get_jwt_identity
from werkzeug.security import generate_password_hash
from extensions import db
from models import User

users_bp = Blueprint("users", __name__)


def admin_only():
    if get_jwt().get("role") != "admin":
        return jsonify({"error": "Admin access required."}), 403
    return None


@users_bp.route("/", methods=["GET"])
@jwt_required()
def list_users():
    err = admin_only()
    if err: return err
    users = User.query.order_by(User.name).all()
    return jsonify({"users": [u.to_dict() for u in users]}), 200


@users_bp.route("/", methods=["POST"])
@jwt_required()
def create_user():
    err = admin_only()
    if err: return err

    data     = request.get_json(silent=True) or {}
    name     = (data.get("name") or "").strip()
    phone    = (data.get("phone") or "").strip()
    password = data.get("password", "").strip()
    role     = data.get("role", "user")

    if not name or not phone or not password:
        return jsonify({"error": "name, phone, and password are required."}), 400
    if role not in ("admin", "user"):
        return jsonify({"error": "role must be 'admin' or 'user'."}), 400
    if User.query.filter_by(phone=phone).first():
        return jsonify({"error": "Phone number already registered."}), 409

    user = User(
        name     = name,
        phone    = phone,
        password = generate_password_hash(password),
        role     = role,
        active   = True,
    )
    db.session.add(user)
    db.session.commit()
    return jsonify({"user": user.to_dict()}), 201


@users_bp.route("/<int:uid>", methods=["PUT"])
@jwt_required()
def update_user(uid):
    err = admin_only()
    if err: return err

    user = User.query.get_or_404(uid)
    data = request.get_json(silent=True) or {}

    # Prevent deactivating the only admin
    if "active" in data and not data["active"] and user.role == "admin":
        admin_count = User.query.filter_by(role="admin", active=True).count()
        if admin_count <= 1:
            return jsonify({"error": "Cannot disable the only active admin."}), 409

    if "name"   in data: user.name   = data["name"].strip()
    if "role"   in data: user.role   = data["role"]
    if "active" in data: user.active = bool(data["active"])

    db.session.commit()
    return jsonify({"user": user.to_dict()}), 200


@users_bp.route("/<int:uid>/password", methods=["PUT"])
@jwt_required()
def reset_password(uid):
    claims  = get_jwt()
    self_id = int(get_jwt_identity())

    # Admin can reset anyone; user can only reset their own
    if claims.get("role") != "admin" and self_id != uid:
        return jsonify({"error": "Forbidden."}), 403

    data         = request.get_json(silent=True) or {}
    new_password = data.get("password", "").strip()
    if len(new_password) < 6:
        return jsonify({"error": "Password must be at least 6 characters."}), 400

    user = User.query.get_or_404(uid)
    user.password = generate_password_hash(new_password)
    db.session.commit()
    return jsonify({"message": "Password updated."}), 200


@users_bp.route("/<int:uid>", methods=["DELETE"])
@jwt_required()
def delete_user(uid):
    err = admin_only()
    if err: return err

    self_id = int(get_jwt_identity())
    if self_id == uid:
        return jsonify({"error": "Cannot delete your own account."}), 409

    user = User.query.get_or_404(uid)
    db.session.delete(user)
    db.session.commit()
    return jsonify({"message": "User deleted."}), 200
