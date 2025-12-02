from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class Order(Base):
    __tablename__ = "orders"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    menu_item_id: Mapped[int] = mapped_column(ForeignKey("menu_items.id"), nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="Preparing")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    # Relationships (Use string names to avoid circular imports)
    user = relationship("User", backref="orders")
    menu_item = relationship("MenuItem")

    def __repr__(self: "Order") -> str:
        return f"<Order {self.id} u={self.user_id} i={self.menu_item_id} s={self.status}>"
