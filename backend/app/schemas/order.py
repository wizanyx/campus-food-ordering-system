from datetime import datetime
from pydantic import BaseModel

# Input: We only need the item_id. User ID comes from the logged-in user
# (or passed manually for now since we skipped complex auth)
class OrderCreate(BaseModel):
    menu_item_id: int
    user_id: int

# Output: What we show on the dashboard
class Order(BaseModel):
    id: int
    status: str
    created_at: datetime
    menu_item_id: int
    # We aren't nesting the full item details here to keep it simple for now

    class Config:
        from_attributes = True
