package handlers

import (
	"math"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/vnghi61/ecommerce/config"
	"github.com/vnghi61/ecommerce/models"
)

func GetNewsCategories(c *gin.Context) {
    var categories []models.NewsCategory
    var total int64

    // Lấy query params
    page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
    limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
    search := c.Query("search")

    if page < 1 {
        page = 1
    }
    if limit < 1 {
        limit = 10
    }

    offset := (page - 1) * limit

    // Tạo query cơ bản
    query := config.DB.Model(&models.NewsCategory{})

    // Nếu có search
    if search != "" {
        query = query.Where("name LIKE ? OR slug LIKE ?", "%"+search+"%", "%"+search+"%")
    }

    // Đếm tổng số record
    if err := query.Count(&total).Error; err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }

    // Lấy data có phân trang
    if err := query.Limit(limit).Offset(offset).Find(&categories).Error; err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }

    c.JSON(200, gin.H{
        "data":       categories,
        "page":       page,
        "limit":      limit,
        "total":      total,
        "totalPages": int(math.Ceil(float64(total) / float64(limit))),
    })
}

func CreateNewsCategories(c *gin.Context) {
	var req models.NewsCategory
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

func UpdateNewsCategories(c *gin.Context) {
    var category models.NewsCategory
    id := c.Param("id")

    if err := config.DB.First(&category, id).Error; err != nil {
        c.JSON(404, gin.H{"error": "News Category not found"})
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

func DeleteNewsCategories(c *gin.Context) {
	if err := config.DB.Delete(&models.NewsCategory{}, c.Param("id")).Error; err != nil {
		c.JSON(500, gin.H{"error": err.Error()})
		return
	}
	c.JSON(200, gin.H{"message": "News Category deleted"})
}