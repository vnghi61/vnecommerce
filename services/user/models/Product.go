package models

import "time"

type Product struct {
	ID            uint      `gorm:"primaryKey" json:"id"`
	Name          *string   `gorm:"unique" json:"name"`
	Slug          *string   `gorm:"unique" json:"slug"`

	CategoryId *uint    `json:"category_id,omitempty"`
	Category   Category `gorm:"foreignKey:CategoryId;references:ID;constraint:OnUpdate:CASCADE,OnDelete:SET NULL;" json:"category,omitempty"`

	BrandId *uint   `json:"brand_id,omitempty"`
	Brand   Brand   `gorm:"foreignKey:BrandId;references:ID;constraint:OnUpdate:CASCADE,OnDelete:SET NULL;" json:"brand,omitempty"`
	
	UnitId  *uint   `json:"unit_id,omitempty"`
	Unit    Unit    `gorm:"foreignKey:UnitId;references:ID;constraint:OnUpdate:CASCADE,OnDelete:SET NULL;" json:"unit,omitempty"`

	Video         *string   `json:"video,omitempty"`
	Image         *string   `json:"image,omitempty"`

	SalesPrice    *float64  `json:"sales_price" gorm:"default:0"`
	View          float64   `gorm:"default:0" json:"view"`
	Quantity      float64   `json:"quantity" gorm:"default:0"`
	PurchasePrice float64   `json:"purchase_price" gorm:"default:0"`
	ItemCode      *string   `json:"item_code"`
	Display       bool      `json:"display" gorm:"default:1"`
	Description   *string   `json:"description,omitempty"`

	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
}

