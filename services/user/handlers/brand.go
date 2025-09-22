package handlers

import (
	"github.com/gin-gonic/gin"
	"github.com/vnghi61/ecommerce/config"
	"github.com/vnghi61/ecommerce/models"
	"github.com/vnghi61/ecommerce/services"
)

func GetBrands(c *gin.Context) {
    var brands []models.Brand
    var total int64

    params := services.GetPaginationParams(c)
    query := config.DB.Model(&models.Brand{})
    query = services.PaginateQuery(query, params, []string{"name", "slug"})

    if err := query.Count(&total).Error; err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }

    if err := query.Limit(params.Limit).Offset(params.Offset).Find(&brands).Error; err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }

    response := services.CreatePaginationResponse(brands, params, total)
    c.JSON(200, response)
}

func CreateBrands(c *gin.Context) {
	var req models.Brand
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

func UpdateBrands(c *gin.Context) {
    var brand models.Brand
    id := c.Param("id")

    if err := config.DB.First(&brand, id).Error; err != nil {
        c.JSON(404, gin.H{"error": "Brand not found"})
        return
    }

    var input map[string]interface{}
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(400, gin.H{"error": err.Error()})
        return
    }

    if err := config.DB.Model(&brand).Updates(input).Error; err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }

    c.JSON(200, brand)
}

func DeleteBrands(c *gin.Context) {
	if err := config.DB.Delete(&models.Brand{}, c.Param("id")).Error; err != nil {
		c.JSON(500, gin.H{"error": err.Error()})
		return
	}
	c.JSON(200, gin.H{"message": "Brand deleted"})
}