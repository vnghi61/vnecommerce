package models

import "time"

type OrderAddress struct {
	ID uint `gorm:"primaryKey" json:"id"`

	// Liên kết với Order
	OrderID uint  `json:"order_id"`

	// Thông tin người nhận
	Name     string `json:"name"`
	Phone    string `json:"phone"`
	Email    string `json:"email"`
	Address  string `json:"address"`
	City     string `json:"city"`     // hoặc CityID (nếu bạn lưu id từ bảng cities)
	District string `json:"district"` // hoặc DistrictID
	Ward     string `json:"ward"`     // hoặc WardID

	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}
