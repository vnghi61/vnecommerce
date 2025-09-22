package models

import "time"

type CartItem struct {
	ID uint `gorm:"primaryKey" json:"id"`

	CartId uint `json:"cart_id"`
	Cart   Cart `gorm:"constraint:OnUpdate:CASCADE,OnDelete:SET NULL;" json:"cart"`

	ProductId uint    `json:"product_id"`
	Product   Product `gorm:"constraint:OnUpdate:CASCADE,OnDelete:SET NULL;" json:"product"`

	Quantity float64 `json:"quantity" gorm:"default:1"`

	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}
