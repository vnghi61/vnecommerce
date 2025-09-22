package handlers

import (
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/vnghi61/ecommerce/config"
	"github.com/vnghi61/ecommerce/models"
	"github.com/vnghi61/ecommerce/services"
)

func GetProducts(c *gin.Context) {
    var products []models.Product
    var total int64

    params := services.GetPaginationParams(c)
    query := config.DB.Model(&models.Product{})
    query = services.PaginateQuery(query, params, []string{"name", "slug"})

    // Filter by category_id if provided
    if categoryID := c.Query("category_id"); categoryID != "" {
        query = query.Where("category_id = ?", categoryID)
    }

    if err := query.Count(&total).Error; err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }

    if err := query.
        Preload("Category").
        Preload("Brand").
        Preload("Unit").
        Limit(params.Limit).
        Offset(params.Offset).
        Find(&products).Error; err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }

    response := services.CreatePaginationResponse(products, params, total)
    c.JSON(200, response)
}

func GetProductById(c *gin.Context) {
    var product models.Product
    id := c.Param("id")

    if err := config.DB.
        Preload("Category").
        Preload("Brand").
        Preload("Unit").
        First(&product, id).Error; err != nil {
        c.JSON(404, gin.H{"error": "Product not found"})
        return
    }

    c.JSON(200, gin.H{
        "data": product,
    })
}


func CreateProducts(c *gin.Context) {
	var req models.Product

    var input map[string]interface{}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"error": err.Error()})
		return
	}

	if err := config.DB.Create(&req).Error; err != nil {
		c.JSON(500, gin.H{"error": err.Error()})
		return
	}

    // Nếu có image trong input (mảng), convert thành string
    if images, ok := input["image"].([]interface{}); ok {
        var imgList []string
        for _, img := range images {
            if str, ok := img.(string); ok {
                imgList = append(imgList, str)
            }
        }
        imageStr := strings.Join(imgList, ",")
        req.Image = &imageStr
        delete(input, "image")
    }

	c.JSON(200, req)
}

func UpdateProducts(c *gin.Context) {
    var product models.Product
    id := c.Param("id")

    if err := config.DB.First(&product, id).Error; err != nil {
        c.JSON(404, gin.H{"error": "Product not found"})
        return
    }

    var input map[string]interface{}
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(400, gin.H{"error": err.Error()})
        return
    }

    // Nếu có image trong input (mảng), convert thành string
    if images, ok := input["image"].([]interface{}); ok {
        var imgList []string
        for _, img := range images {
            if str, ok := img.(string); ok {
                imgList = append(imgList, str)
            }
        }
        imageStr := strings.Join(imgList, ",")
        product.Image = &imageStr
        delete(input, "image")
    }

    if err := config.DB.Model(&product).Updates(input).Error; err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }

    // Save lại product với image mới (nếu có)
    if err := config.DB.Save(&product).Error; err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }

    c.JSON(200, product)
}


func DeleteProducts(c *gin.Context) {
	if err := config.DB.Delete(&models.Product{}, c.Param("id")).Error; err != nil {
		c.JSON(500, gin.H{"error": err.Error()})
		return
	}
	c.JSON(200, gin.H{"message": "Product deleted"})
}