import { useState } from "react";

import CustomizeDialog from "@/components/features/menu/CustomizeDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import type { MenuItem as MenuItemType } from "@/types/menu.types";

interface MenuItemProps {
  item: MenuItemType;
}

export default function MenuItem({ item }: MenuItemProps) {
  const [showDialog, setShowDialog] = useState(false);

  return (
    <>
      <Card className="group overflow-hidden transition-all duration-300 hover:shadow-lg">
        <CardHeader className="p-0">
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

        <CardContent className="p-4">
          <h3 className="mb-1 line-clamp-1 text-lg font-bold">{item.name}</h3>
          <p className="text-muted-foreground mb-3 line-clamp-2 text-sm">{item.description}</p>
        </CardContent>

        <CardFooter className="flex items-center justify-between p-4 pt-0">
          <span className="text-2xl font-bold text-orange-600">${item.price.toFixed(2)}</span>
          <Button
            onClick={() => setShowDialog(true)}
            className="bg-linear-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700"
          >
            Add to Cart
          </Button>
        </CardFooter>
      </Card>

      {/* Customize Dialog */}
      {showDialog && <CustomizeDialog item={item} onClose={() => setShowDialog(false)} />}
    </>
  );
}
