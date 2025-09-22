package models

import "time"

type News struct {
	ID         uint      `gorm:"primaryKey" json:"id"`
	Name       string    `json:"name"`

	CategoryId *uint     `json:"category_id"`
	Category   Category  `gorm:"constraint:OnUpdate:CASCADE,OnDelete:SET NULL;" json:"category"`

	UserId     *uint     `json:"user_id"`
	User       User      `gorm:"constraint:OnUpdate:CASCADE,OnDelete:SET NULL;" json:"user"`

	Slug       string    `gorm:"unique" json:"slug"`
	Image      string    `json:"image"`
	Content    string    `json:"content"`
	View       float64   `json:"view" gorm:"default:0"`

	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`
}
