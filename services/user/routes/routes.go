package routes

import (
	"github.com/gin-gonic/gin"
	"github.com/vnghi61/ecommerce/handlers"
	"github.com/vnghi61/ecommerce/middleware"
)

func SetupRoutes(router *gin.Engine) {
	// Auth routes (public)
	auth := router.Group("/")
	{
		auth.POST("/register", handlers.Register)
		auth.POST("/login", handlers.Login)
		auth.POST("/upload", handlers.UploadImage)

		auth.GET("/brands", handlers.GetBrands)
		auth.GET("/units", handlers.GetUnits)
		auth.GET("/categories", handlers.GetCategories)
		auth.GET("/news-categories", handlers.GetNewsCategories)
		auth.GET("/news", handlers.GetNews)
		auth.GET("/news/:id", handlers.GetNewsById)
		auth.GET("/products", handlers.GetProducts)
		auth.GET("/products/:id", handlers.GetProductById)
		auth.POST("/consultation", handlers.CreateConsultation)
	}

	// User routes (cần authentication)
	user := router.Group("/")
	user.Use(middlewares.AuthMiddleware())
	{
		user.POST("/checkout-order", handlers.CreateOrder)
		user.GET("/profile/:id", handlers.GetProfile)
		user.GET("/cart", handlers.GetCart)
		user.POST("/update-item-cart/:id/:item_id", handlers.UpdateQuantityItemCart)
		user.POST("/cart", handlers.CreateCart)
		user.POST("add-item-cart", handlers.AddItemToCart)
		user.DELETE("remove-item-cart/:id", handlers.RemoteItemCart)
		user.GET("/orders", handlers.GetOrder)
		user.PUT("/orders/:id/cancel", handlers.CancelOrder)
	}

	// Admin routes (cần authentication + admin)
	admin := router.Group("/")
	admin.Use(middlewares.AuthMiddleware(), middlewares.AdminMiddleware())
	{
		// User management
		admin.GET("/users", handlers.GetUsers)
		admin.POST("/users", handlers.CreateUsers)
		admin.PUT("/users/:id", handlers.UpdateUsers)
		admin.DELETE("/users/:id", handlers.DeleteUsers)

		// Brand management
		admin.POST("/brands", handlers.CreateBrands)
		admin.PUT("/brands/:id", handlers.UpdateBrands)
		admin.DELETE("/brands/:id", handlers.DeleteBrands)

		// Unit management
		admin.POST("/units", handlers.CreateUnits)
		admin.PUT("/units/:id", handlers.UpdateUnits)
		admin.DELETE("/units/:id", handlers.DeleteUnits)

		// Category management
		admin.POST("/categories", handlers.CreateCategories)
		admin.PUT("/categories/:id", handlers.UpdateCategories)
		admin.DELETE("/categories/:id", handlers.DeleteCategories)

		// Product management
		admin.POST("/products", handlers.CreateProducts)
		admin.PUT("/products/:id", handlers.UpdateProducts)
		admin.DELETE("/products/:id", handlers.DeleteProducts)

		// News category management
		admin.POST("/news-categories", handlers.CreateNewsCategories)
		admin.PUT("/news-categories/:id", handlers.UpdateNewsCategories)
		admin.DELETE("/news-categories/:id", handlers.DeleteNewsCategories)

		// News management
		admin.POST("/news", handlers.CreateNews)
		admin.PUT("/news/:id", handlers.UpdateNews)
		admin.DELETE("/news/:id", handlers.DeleteNews)

		// Consultation management
		admin.GET("/consultation", handlers.GetConsultation)
		admin.PUT("/consultation/:id", handlers.UpdateNews)

		// Dashboard stats
		admin.GET("/dashboard/stats", handlers.GetDashboardStats)
	}
}