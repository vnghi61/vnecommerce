package handlers

import (
	"github.com/gin-gonic/gin"
	"github.com/vnghi61/ecommerce/config"
	"github.com/vnghi61/ecommerce/models"
	"github.com/vnghi61/ecommerce/services"
	"github.com/vnghi61/ecommerce/utils"
)

type CreateOrderRequest struct {
	Name          string              `json:"name"`
	Phone         string              `json:"phone"`
	Email         string              `json:"email"`
	Note          string              `json:"note"`
	PaymentMethod string              `json:"payment_method"`
	OrderItems    []models.OrderItem  `json:"order_items"`
	OrderAddress  models.OrderAddress `json:"order_address"`
}

func GetOrder(c *gin.Context) {
	var orders []models.Order
	var total int64

	// Get user_id from context
	userId, exists := c.Get("user_id")
	if !exists {
		c.JSON(401, gin.H{"error": "User not authenticated"})
		return
	}

	uid, ok := userId.(uint)
	if !ok {
		c.JSON(500, gin.H{"error": "Invalid user_id type"})
		return
	}

	params := services.GetPaginationParams(c)
	query := config.DB.
        Preload("User").
		Preload("OrderItems").
		Preload("OrderItems.Product").
		Preload("OrderAddress").
		Where("user_id = ?", uid).
		Order("created_at DESC").
		Model(&models.Order{})

	// Apply search and pagination
	services.PaginateQuery(query, params, []string{"invoice_number"})

	if err := query.Count(&total).Error; err != nil {
		c.JSON(500, gin.H{"error": err.Error()})
		return
	}

	if err := query.Limit(params.Limit).Offset(params.Offset).Find(&orders).Error; err != nil {
		c.JSON(500, gin.H{"error": err.Error()})
		return
	}

	response := services.CreatePaginationResponse(orders, params, total)
	c.JSON(200, response)
}

func CreateOrder(c *gin.Context) {
	var req CreateOrderRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"error": err.Error()})
		return
	}

	// Validate required fields
	if len(req.OrderItems) == 0 {
		c.JSON(400, gin.H{"error": "Order items are required"})
		return
	}

	if req.OrderAddress.Name == "" || req.OrderAddress.Phone == "" || req.OrderAddress.Address == "" {
		c.JSON(400, gin.H{"error": "Name, phone, and address are required"})
		return
	}

	// Get user_id from context
	userId, exists := c.Get("user_id")
	if !exists {
		c.JSON(401, gin.H{"error": "User not authenticated"})
		return
	}

	uid, ok := userId.(uint)
	if !ok {
		c.JSON(500, gin.H{"error": "Invalid user_id type"})
		return
	}

	// Calculate order totals
	var subtotal float64
	var totalQuantity int
	var totalItems int

	for _, item := range req.OrderItems {
		subtotal += item.Price * float64(item.Quantity)
		totalQuantity += item.Quantity
		totalItems++
	}

	// Create order with calculated fields
	order := models.Order{
		UserId:        uid,
		Subtotal:      subtotal,
		Total:         subtotal,
		TotalQuantity: float64(totalQuantity),
		TotalItems:    float64(totalItems),
		OrderStatus:   "pending",
		PaymentStatus:   "unpaid",
		PaymentMethod: req.PaymentMethod,
		Note:          req.Note,
        OrderType: "online",
	}

	// Start transaction
	tx := config.DB.Begin()
	if tx.Error != nil {
		c.JSON(500, gin.H{"error": "Failed to start transaction"})
		return
	}

	// Create order
	if err := tx.Create(&order).Error; err != nil {
		tx.Rollback()
		c.JSON(500, gin.H{"error": "Failed to create order: " + err.Error()})
		return
	}

	// Update invoice number with order ID
	order.InvoiceNumber = utils.GetInvoiceNumber(order.ID)
	if err := tx.Save(&order).Error; err != nil {
		tx.Rollback()
		c.JSON(500, gin.H{"error": "Failed to update invoice number: " + err.Error()})
		return
	}

	// Create order items
	var productIDs []uint
	for _, item := range req.OrderItems {
		orderItem := models.OrderItem{
			OrderID:   order.ID,
			ProductID: uint(item.ID),
			Quantity:  item.Quantity,
			Price:     item.Price,
			Image:     item.Image,
		}
		productIDs = append(productIDs, uint(item.ID))
		if err := tx.Create(&orderItem).Error; err != nil {
			tx.Rollback()
			c.JSON(500, gin.H{"error": "Failed to create order item: " + err.Error()})
			return
		}
	}

	// Create order address
	req.OrderAddress.OrderID = order.ID
	if err := tx.Create(&req.OrderAddress).Error; err != nil {
		tx.Rollback()
		c.JSON(500, gin.H{"error": "Failed to create order address: " + err.Error()})
		return
	}

	if err := tx.Where("product_id IN (?)", productIDs).Delete(&models.CartItem{}).Error; err != nil {
		tx.Rollback()
		c.JSON(500, gin.H{"error": "Failed to clear cart: " + err.Error()})
		return
	}

	// Commit transaction
	if err := tx.Commit().Error; err != nil {
		c.JSON(500, gin.H{"error": "Failed to commit transaction"})
		return
	}

	c.JSON(200, gin.H{
		"message": "Order created successfully",
		"order":   order,
		"items":   req.OrderItems,
		"address": req.OrderAddress,
	})
}

func CancelOrder(c *gin.Context) {
	orderID := c.Param("id")
	
	// Get user_id from context
	userId, exists := c.Get("user_id")
	if !exists {
		c.JSON(401, gin.H{"error": "User not authenticated"})
		return
	}

	uid, ok := userId.(uint)
	if !ok {
		c.JSON(500, gin.H{"error": "Invalid user_id type"})
		return
	}

	// Find order and check ownership
	var order models.Order
	if err := config.DB.Where("id = ? AND user_id = ?", orderID, uid).First(&order).Error; err != nil {
		c.JSON(404, gin.H{"error": "Order not found"})
		return
	}

	// Check if order can be cancelled
	if order.OrderStatus != "pending" {
		c.JSON(400, gin.H{"error": "Order cannot be cancelled"})
		return
	}

	// Update order status
	if err := config.DB.Model(&order).Update("order_status", "cancelled").Error; err != nil {
		c.JSON(500, gin.H{"error": "Failed to cancel order"})
		return
	}

	c.JSON(200, gin.H{"message": "Order cancelled successfully"})
}
