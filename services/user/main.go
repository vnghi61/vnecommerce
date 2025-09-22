package main

import (
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/vnghi61/ecommerce/config"
	"github.com/vnghi61/ecommerce/models"
	"github.com/vnghi61/ecommerce/routes"
)

func main() {
	// Connect to database
	config.ConnectDatabase()

	// Auto migrate tables
	config.DB.AutoMigrate(&models.User{})
	config.DB.AutoMigrate(&models.Category{})
	config.DB.AutoMigrate(&models.Unit{})
	config.DB.AutoMigrate(&models.Brand{})
	config.DB.AutoMigrate(&models.Product{})
	config.DB.AutoMigrate(&models.News{})
	config.DB.AutoMigrate(&models.NewsCategory{})
	config.DB.AutoMigrate(&models.Cart{})
	config.DB.AutoMigrate(&models.CartItem{})
	config.DB.AutoMigrate(&models.Consultation{})
	config.DB.AutoMigrate(&models.Order{})
	config.DB.AutoMigrate(&models.OrderItem{})
	config.DB.AutoMigrate(&models.OrderAddress{})


	// Setup Gin router
	router := gin.Default()

	// CORS middleware
	router.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"*"},
		AllowMethods:     []string{"POST", "GET", "PUT", "DELETE"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

	// Serve static files
	router.Static("/uploads", "./uploads")

	// Setup routes
	routes.SetupRoutes(router)

	// Start server
	router.Run(":8081")
}
