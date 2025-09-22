package models

import "time"

type Consultation struct {
	ID   uint   `gorm:"primaryKey" json:"id"`

	Name string `json:"name"`
	Phone string `json:"phone"`
	Email string `json:"email"`
	Topic string `json:"subject"`
	Message string `json:"message"`
	Status string `json:"status"`

	CreatedAt     time.Time `json:"created_at"`
    UpdatedAt     time.Time `json:"updated_at"`
}