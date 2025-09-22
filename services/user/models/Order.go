package models

import "time"

type Order struct {
	ID uint `gorm:"primaryKey" json:"id"`

	UserId uint `json:"user_id"`
	User   User `gorm:"constraint:OnUpdate:CASCADE,OnDelete:SET NULL;" json:"user"`

	InvoiceNumber string  `json:"invoice_number"`
	OrderType     string  `json:"order_type"`
	ShippingFee   float64 `json:"shipping_fee"`
	Discount      float64 `json:"discount"`
	Subtotal      float64 `json:"subtotal"`
	Total         float64 `json:"total"`
	PaidAmount    float64 `json:"paid_amount"`
	DueAmount     float64 `json:"due_amount"`
	OrderStatus   string  `json:"order_status"`
	Note          string  `json:"note"`
	CancelNote    string  `json:"cancel_note"`
	PaymentMethod string  `json:"payment_method"`
	TotalQuantity float64 `json:"total_quantity"`
	TotalItems    float64 `json:"total_items"`
	PaymentStatus string `json:"payment_status"`

	OrderItems []OrderItem `json:"order_items" gorm:"foreignKey:OrderID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;"`

	OrderAddress OrderAddress `json:"order_address" gorm:"foreignKey:OrderID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;"`

	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}
