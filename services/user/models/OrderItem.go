package models

import "time"

type OrderItem struct {
    ID       uint    `gorm:"primaryKey" json:"id"`
    OrderID  uint    `json:"order_id"`
    ProductID uint   `json:"product_id"`
    Product  Product `gorm:"foreignKey:ProductID;constraint:OnUpdate:CASCADE,OnDelete:SET NULL;" json:"product"`
    Quantity int     `json:"quantity" gorm:"default:1"`
    Price    float64 `json:"price"`
    Image    string  `json:"image"`
    CreatedAt time.Time `json:"created_at"`
    UpdatedAt time.Time `json:"updated_at"`
}

