"""
Database Models — NOC IMS
"""

from datetime import datetime
from extensions import db


class User(db.Model):
    __tablename__ = "users"

    id       = db.Column(db.Integer,     primary_key=True)
    name     = db.Column(db.String(120), nullable=False)
    phone    = db.Column(db.String(20),  unique=True, nullable=False, index=True)
    password = db.Column(db.String(256), nullable=False)          # bcrypt hash
    role     = db.Column(db.String(10),  nullable=False, default="user")  # admin | user
    active   = db.Column(db.Boolean,     default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    logs = db.relationship("Log", backref="user", lazy=True)

    def to_dict(self):
        return {
            "id":         self.id,
            "name":       self.name,
            "phone":      self.phone,
            "role":       self.role,
            "active":     self.active,
            "created_at": self.created_at.strftime("%Y-%m-%d %H:%M"),
        }


class Item(db.Model):
    __tablename__ = "items"

    id          = db.Column(db.Integer,     primary_key=True)
    name        = db.Column(db.String(150), nullable=False)
    category    = db.Column(db.String(80),  nullable=False, index=True)
    description = db.Column(db.String(300), default="")
    total       = db.Column(db.Integer,     default=0)
    available   = db.Column(db.Integer,     default=0)
    damaged     = db.Column(db.Integer,     default=0)
    created_at  = db.Column(db.DateTime,    default=datetime.utcnow)
    updated_at  = db.Column(db.DateTime,    default=datetime.utcnow, onupdate=datetime.utcnow)

    logs = db.relationship("Log", backref="item", lazy=True)

    @property
    def in_use(self):
        return self.total - self.available - self.damaged

    def to_dict(self):
        return {
            "id":          self.id,
            "name":        self.name,
            "category":    self.category,
            "description": self.description,
            "total":       self.total,
            "available":   self.available,
            "in_use":      self.in_use,
            "damaged":     self.damaged,
            "updated_at":  self.updated_at.strftime("%Y-%m-%d %H:%M") if self.updated_at else "",
        }


class Log(db.Model):
    __tablename__ = "logs"

    id        = db.Column(db.Integer,    primary_key=True)
    item_id   = db.Column(db.Integer,    db.ForeignKey("items.id"), nullable=False, index=True)
    user_id   = db.Column(db.Integer,    db.ForeignKey("users.id"), nullable=False, index=True)
    action    = db.Column(db.String(20), nullable=False)   # use | return | damaged
    qty       = db.Column(db.Integer,    default=1)
    status    = db.Column(db.String(20), nullable=False)   # in-use | available | damaged
    comment   = db.Column(db.String(500), default="")
    timestamp = db.Column(db.DateTime,   default=datetime.utcnow, index=True)

    def to_dict(self):
        return {
            "id":        self.id,
            "item_id":   self.item_id,
            "item_name": self.item.name   if self.item else "",
            "user_id":   self.user_id,
            "user_name": self.user.name   if self.user else "",
            "action":    self.action,
            "qty":       self.qty,
            "status":    self.status,
            "comment":   self.comment,
            "timestamp": self.timestamp.strftime("%Y-%m-%d %H:%M"),
        }
