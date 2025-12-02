from pydantic import BaseModel

# Shared properties
class MenuItemBase(BaseModel):
    name: str
    price: int
    description: str | None = None
    is_available: bool = True

# Properties to receive on item creation
class MenuItemCreate(MenuItemBase):
    pass

# Properties to return to client (includes the ID from the DB)
class MenuItem(MenuItemBase):
    id: int

    class Config:
        from_attributes = True
