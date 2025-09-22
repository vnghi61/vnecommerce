package services

import (
	"math"
	"strconv"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type PaginationParams struct {
	Page   int
	Limit  int
	Search string
	Offset int
}

type PaginationResponse struct {
	Data       interface{} `json:"data"`
	Page       int         `json:"page"`
	Limit      int         `json:"limit"`
	Total      int64       `json:"total"`
	TotalPages int         `json:"totalPages"`
}

func GetPaginationParams(c *gin.Context) PaginationParams {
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

	return PaginationParams{
		Page:   page,
		Limit:  limit,
		Search: search,
		Offset: offset,
	}
}

func PaginateQuery(query *gorm.DB, params PaginationParams, searchFields []string) *gorm.DB {
	if params.Search != "" && len(searchFields) > 0 {
		searchQuery := ""
		searchArgs := []interface{}{}
		
		for i, field := range searchFields {
			if i > 0 {
				searchQuery += " OR "
			}
			searchQuery += field + " LIKE ?"
			searchArgs = append(searchArgs, "%"+params.Search+"%")
		}
		
		query = query.Where(searchQuery, searchArgs...)
	}

	return query
}

func CreatePaginationResponse(data interface{}, params PaginationParams, total int64) PaginationResponse {
	return PaginationResponse{
		Data:       data,
		Page:       params.Page,
		Limit:      params.Limit,
		Total:      total,
		TotalPages: int(math.Ceil(float64(total) / float64(params.Limit))),
	}
}