package handlers

import (
	"github.com/gin-gonic/gin"
	"github.com/vnghi61/ecommerce/config"
	"github.com/vnghi61/ecommerce/models"
	"github.com/vnghi61/ecommerce/services"
)

func GetCart(c *gin.Context) {
    var cart []models.Cart
    var total int64

    params := services.GetPaginationParams(c)
    query := config.DB.
        Preload("CartItems").
        Preload("CartItems.Product").
        Model(&models.Cart{})

    if err := query.Count(&total).Error; err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }

    if err := query.Limit(params.Limit).Offset(params.Offset).Find(&cart).Error; err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }

    response := services.CreatePaginationResponse(cart, params, total)
    c.JSON(200, response)
}

func CreateCart(c *gin.Context) {
	var req models.Cart
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"error": err.Error()})
		return
	}

	if err := config.DB.Create(&req).Error; err != nil {
		c.JSON(500, gin.H{"error": err.Error()})
		return
	}

	c.JSON(200, req)
}

type UpdateQuantityRequest struct {
    Quantity float64 `json:"quantity"`
}

func UpdateQuantityItemCart(c *gin.Context) {
    var cart models.Cart
    var cartItem models.CartItem
    var req UpdateQuantityRequest

    id := c.Param("id")
    cartItemID := c.Param("item_id")

    // Parse JSON body
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(400, gin.H{"error": "Invalid request body"})
        return
    }

    if err := config.DB.Where("id = ?", id).First(&cart).Error; err != nil {
        c.JSON(404, gin.H{"error": "Cart not found"})
        return
    }

    if err := config.DB.Where("id = ?", cartItemID).First(&cartItem).Error; err != nil {
        c.JSON(404, gin.H{"error": "Cart item not found"})
        return
    }

    if err := config.DB.Model(&cartItem).Update("quantity", req.Quantity).Error; err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }

    c.JSON(200, cartItem)
}

type AddItemRequest struct {
    ProductId uint    `json:"product_id"`
    Quantity  float64 `json:"quantity"`
}

func AddItemToCart(c *gin.Context) {
    var cart models.Cart
    var cartItem models.CartItem
    var req AddItemRequest

    // Lấy cart theo user_id
    if userID, exists := c.Get("user_id"); exists {
        if uid, ok := userID.(uint); ok {
            if err := config.DB.Where("user_id = ?", uid).First(&cart).Error; err != nil {
                c.JSON(404, gin.H{"error": "Cart not found"})
                return
            }
        }
    }

    // Parse body JSON
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(400, gin.H{"error": err.Error()})
        return
    }

    // Kiểm tra xem sản phẩm đã có trong cart chưa
    if err := config.DB.Where("cart_id = ? AND product_id = ?", cart.ID, req.ProductId).First(&cartItem).Error; err == nil {
        // Nếu đã tồn tại thì update số lượng
        cartItem.Quantity += req.Quantity
        if err := config.DB.Save(&cartItem).Error; err != nil {
            c.JSON(500, gin.H{"error": err.Error()})
            return
        }
    } else {
        // Nếu chưa có thì tạo mới
        newCartItem := models.CartItem{
            CartId:    cart.ID,
            ProductId: req.ProductId,
            Quantity:  req.Quantity,
        }
        if err := config.DB.Create(&newCartItem).Error; err != nil {
            c.JSON(500, gin.H{"error": err.Error()})
            return
        }
        cartItem = newCartItem
    }

    c.JSON(200, cartItem)
}

func RemoteItemCart(c *gin.Context){
    var cart models.Cart

    // Lấy cart theo user_id
    if userID, exists := c.Get("user_id"); exists {
        if uid, ok := userID.(uint); ok {
            if err := config.DB.Where("user_id = ?", uid).First(&cart).Error; err != nil {
                c.JSON(404, gin.H{"error": "Cart not found"})
                return
            }
        }
    }

    cartItemID := c.Param("id")

    if err := config.DB.Where("id = ? AND cart_id = ?", cartItemID, cart.ID).
        Delete(&models.CartItem{}).Error; err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }

	c.JSON(200, gin.H{"message": "Product deleted"})
}



