package handlers

import (
	"time"

	"github.com/gin-gonic/gin"
	"github.com/vnghi61/ecommerce/config"
	"github.com/vnghi61/ecommerce/models"
)

type DashboardStats struct {
	TotalUsers      int64                    `json:"total_users"`
	TotalProducts   int64                    `json:"total_products"`
	TotalNews       int64                    `json:"total_news"`
	TotalOrders     int64                    `json:"total_orders"`
	MonthlyOrders   []int                    `json:"monthly_orders"`
	OrdersByStatus  []OrderStatusCount       `json:"orders_by_status"`
	RevenueData     []float64                `json:"revenue_data"`
}

type OrderStatusCount struct {
	Status string `json:"status"`
	Count  int64  `json:"count"`
}

func GetDashboardStats(c *gin.Context) {
	var stats DashboardStats

	// Get total counts
	config.DB.Model(&models.User{}).Count(&stats.TotalUsers)
	config.DB.Model(&models.Product{}).Count(&stats.TotalProducts)
	config.DB.Model(&models.News{}).Count(&stats.TotalNews)
	config.DB.Model(&models.Order{}).Count(&stats.TotalOrders)

	// Get monthly orders for current year
	currentYear := time.Now().Year()
	monthlyOrders := make([]int, 12)
	
	for month := 1; month <= 12; month++ {
		var count int64
		config.DB.Model(&models.Order{}).
			Where("YEAR(created_at) = ? AND MONTH(created_at) = ?", currentYear, month).
			Count(&count)
		monthlyOrders[month-1] = int(count)
	}
	stats.MonthlyOrders = monthlyOrders

	// Get orders by status
	var orderStatusCounts []OrderStatusCount
	config.DB.Model(&models.Order{}).
		Select("order_status as status, COUNT(*) as count").
		Group("order_status").
		Scan(&orderStatusCounts)
	stats.OrdersByStatus = orderStatusCounts

	// Get monthly revenue for current year
	revenueData := make([]float64, 12)
	for month := 1; month <= 12; month++ {
		var totalRevenue float64
		config.DB.Model(&models.Order{}).
			Select("COALESCE(SUM(total), 0)").
			Where("YEAR(created_at) = ? AND MONTH(created_at) = ? AND order_status = ?", currentYear, month, "delivered").
			Scan(&totalRevenue)
		revenueData[month-1] = totalRevenue / 1000000 // Convert to millions
	}
	stats.RevenueData = revenueData

	c.JSON(200, stats)
}