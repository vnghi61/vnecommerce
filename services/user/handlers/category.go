package handlers

import (
	"github.com/gin-gonic/gin"
	"github.com/vnghi61/ecommerce/config"
	"github.com/vnghi61/ecommerce/models"
	"github.com/vnghi61/ecommerce/services"
)

func GetCategories(c *gin.Context) {
    var categories []models.Category
    var total int64

    params := services.GetPaginationParams(c)
    query := config.DB.Model(&models.Category{})
    query = services.PaginateQuery(query, params, []string{"name", "slug"})

    if err := query.Count(&total).Error; err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }

    if err := query.Limit(params.Limit).Offset(params.Offset).Find(&categories).Error; err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }

    response := services.CreatePaginationResponse(categories, params, total)
    c.JSON(200, response)
}

func CreateCategories(c *gin.Context) {
	var req models.Category
    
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

func UpdateCategories(c *gin.Context) {
    var category models.Category
    id := c.Param("id")

    if err := config.DB.First(&category, id).Error; err != nil {
        c.JSON(404, gin.H{"error": "Category not found"})
        return
    }

    var input map[string]interface{}
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(400, gin.H{"error": err.Error()})
        return
    }

    if err := config.DB.Model(&category).Updates(input).Error; err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }

    c.JSON(200, category)
}

func DeleteCategories(c *gin.Context) {
	if err := config.DB.Delete(&models.Category{}, c.Param("id")).Error; err != nil {
		c.JSON(500, gin.H{"error": err.Error()})
		return
	}
	c.JSON(200, gin.H{"message": "Category deleted"})
}