"""
NOC Inventory Management System — Flask Backend
BSCPLC / BSCCL Network Operations Centre
"""

from flask import Flask
from flask_cors import CORS
from extensions import db, jwt
from config import Config

# ── Blueprints ────────────────────────────────────────────────────────────────
from routes.auth   import auth_bp
from routes.items  import items_bp
from routes.logs   import logs_bp
from routes.users  import users_bp
from routes.reports import reports_bp

def create_app(config_class=Config):
    app = Flask(__name__, static_folder="../frontend_build", static_url_path="/")
    app.config.from_object(config_class)

    # Extensions
    db.init_app(app)
    jwt.init_app(app)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # Register blueprints
    app.register_blueprint(auth_bp,    url_prefix="/api/auth")
    app.register_blueprint(items_bp,   url_prefix="/api/items")
    app.register_blueprint(logs_bp,    url_prefix="/api/logs")
    app.register_blueprint(users_bp,   url_prefix="/api/users")
    app.register_blueprint(reports_bp, url_prefix="/api/reports")

    # Serve React frontend (catch-all for PWA routing)
    @app.route("/", defaults={"path": ""})
    @app.route("/<path:path>")
    def serve_frontend(path):
        import os
        from flask import send_from_directory
        file_path = os.path.join(app.static_folder, path)
        if path and os.path.exists(file_path):
            return send_from_directory(app.static_folder, path)
        return send_from_directory(app.static_folder, "index.html")

    # Create DB tables on first run
    with app.app_context():
        db.create_all()
        seed_initial_data()

    return app


def seed_initial_data():
    """Seed admin user and stationery items if DB is empty."""
    from models import User, Item
    from werkzeug.security import generate_password_hash

    if not User.query.first():
        admin = User(
            name     = "Admin User",
            phone    = "01700000000",
            password = generate_password_hash("admin123"),
            role     = "admin",
            active   = True,
        )
        db.session.add(admin)

        demo_user = User(
            name     = "NOC User Demo",
            phone    = "01800000001",
            password = generate_password_hash("pass123"),
            role     = "user",
            active   = True,
        )
        db.session.add(demo_user)

    if not Item.query.first():
        stationery = [
            # (name, category, total, description)
            ("Paper A4 80gm",         "Paper & Filing", 50,  "A4 80gsm printing paper, per ream"),
            ("Office File",           "Paper & Filing", 30,  "Standard office document file folder"),
            ("Register Book",         "Paper & Filing", 15,  "Ruled register/log book for records"),
            ("Dak File",              "Paper & Filing", 20,  "Dispatch file for correspondence"),
            ("Tac Paper",             "Paper & Filing", 10,  "Adhesive tac/sticky note paper"),
            ("Ball Pen (Iteen)",      "Writing",        100, "Iteen brand ballpoint pens"),
            ("Pilot 0.5 Pen",         "Writing",        40,  "Pilot 0.5mm fine-tip ballpoint pen"),
            ("Highlighter",           "Writing",        20,  "Fluorescent highlighter marker"),
            ("Board Marker (B&B)",    "Writing",        24,  "B&B brand whiteboard marker"),
            ("Permanent Marker",      "Writing",        15,  "Permanent ink marker for labelling"),
            ("Pencil Sharpener",      "Writing",        8,   "Handheld pencil sharpener"),
            ("Fluid (White-out)",     "Writing",        12,  "Correction fluid / white-out"),
            ("Stapler Machine",       "Fastening",      6,   "Standard desktop stapler"),
            ("Stapler Pin",           "Fastening",      30,  "26/6 stapler pin refill box"),
            ("Pin Remover",           "Fastening",      6,   "Staple/pin remover tool"),
            ("Scissor",               "Fastening",      8,   "Office scissors"),
            ("Packaging Tape",        "Fastening",      20,  "Brown packaging/sealing tape"),
            ("Scotch Tape",           "Fastening",      20,  "Clear transparent scotch tape"),
            ("Both Side Gum Tape",    "Fastening",      10,  "Double-sided adhesive gum tape"),
            ("Pencil Battery (AA)",   "Batteries",      40,  "AA-size alkaline batteries"),
            ("Remote Battery (AAA)",  "Batteries",      24,  "AAA-size alkaline batteries"),
            ("Tissue Box",            "Cleaning",       20,  "Facial tissue box"),
            ("Board Brush",           "Cleaning",       6,   "Whiteboard eraser/brush"),
            ("Mr. Brasso",            "Cleaning",       8,   "Brasso metal/surface polish"),
            ("Alcohol Pad",           "Cleaning",       50,  "Isopropyl alcohol cleaning pads"),
            ("Air Freshener",         "Air & Pest",     10,  "Room air freshener spray/refill"),
            ("Good Night (Refill)",   "Air & Pest",     12,  "Mosquito repellent liquid refill"),
            ("Aerosol",               "Air & Pest",     8,   "Aerosol insect/mosquito spray"),
            ("Glow Stick",            "Misc",           10,  "Emergency glow sticks for NOC use"),
        ]
        for name, cat, total, desc in stationery:
            db.session.add(Item(
                name=name, category=cat,
                total=total, available=total,
                damaged=0, description=desc
            ))

    db.session.commit()


if __name__ == "__main__":
    app = create_app()
    app.run(host="0.0.0.0", port=5000, debug=False)
