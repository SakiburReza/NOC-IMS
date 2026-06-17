"""
Auth Routes — /api/auth
POST /login    → returns access_token + refresh_token
POST /refresh  → returns new access_token
GET  /me       → returns current user info
"""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import (
    create_access_token, create_refresh_token,
    jwt_required, get_jwt_identity, get_jwt
)
from werkzeug.security import check_password_hash
from models import User

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/login", methods=["POST"])
def login():
    data  = request.get_json(silent=True) or {}
    phone = (data.get("phone") or "").strip()
    password = data.get("password", "")

    if not phone or not password:
        return jsonify({"error": "Phone and password are required."}), 400

    user = User.query.filter_by(phone=phone).first()

    if not user or not check_password_hash(user.password, password):
        return jsonify({"error": "Invalid phone number or password."}), 401

    if not user.active:
        return jsonify({"error": "Account is disabled. Contact admin."}), 403

    additional_claims = {"role": user.role, "name": user.name}

    access_token  = create_access_token(identity=str(user.id), additional_claims=additional_claims)
    refresh_token = create_refresh_token(identity=str(user.id), additional_claims=additional_claims)

    return jsonify({
        "access_token":  access_token,
        "refresh_token": refresh_token,
        "user": user.to_dict(),
    }), 200


@auth_bp.route("/refresh", methods=["POST"])
@jwt_required(refresh=True)
def refresh():
    identity = get_jwt_identity()
    claims   = get_jwt()
    new_token = create_access_token(
        identity=identity,
        additional_claims={"role": claims.get("role"), "name": claims.get("name")}
    )
    return jsonify({"access_token": new_token}), 200


@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def me():
    user = User.query.get(int(get_jwt_identity()))
    if not user:
        return jsonify({"error": "User not found."}), 404
    return jsonify({"user": user.to_dict()}), 200
