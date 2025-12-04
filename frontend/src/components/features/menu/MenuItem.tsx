import { useState } from "react";

import CustomizeDialog from "@/components/features/menu/CustomizeDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import type { MenuItem as MenuItemType } from "@/types/menu.types";
//import "@/css/MenuItem.css";

interface MenuItemProps {
  item: MenuItemType;
}

export default function MenuItem({ item }: MenuItemProps) {
  const [showDialog, setShowDialog] = useState(false);

  return (
    <>
      <Card className="card-container group overflow-hidden">
        <CardHeader className="card-header p-0">
          <div className="bg-muted h-48 overflow-hidden">
            <img
              src={
                item.image ||
                `https://via.placeholder.com/400x300?text=${encodeURIComponent(item.name)}`
              }
              alt={item.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
            />
          </div>
        </CardHeader>

        <CardContent className="card-content p-4">
          <h3 className="mb-1 line-clamp-1 text-lg font-bold">{item.name}</h3>
          <p className="text-muted-foreground mb-3 line-clamp-2 text-sm">{item.description}</p>
        </CardContent>

        <CardFooter className="card-footer flex items-center justify-between p-4 pt-0">
          <span className="price text-2xl font-bold text-orange-600">${item.price.toFixed(2)}</span>
          <Button onClick={() => setShowDialog(true)} className="add-to-cart-button">
            Add to Cart
          </Button>
        </CardFooter>
      </Card>

      {/* Customize Dialog */}
      {showDialog && <CustomizeDialog item={item} onClose={() => setShowDialog(false)} />}
    </>
  );
}
