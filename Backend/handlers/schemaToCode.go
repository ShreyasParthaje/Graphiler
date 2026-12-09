package handlers

import (
	"encoding/json"
	"io"
	"net/http"

	"github.com/gin-gonic/gin"
)

type schemaPayload struct {
	Nodes []any `json:"nodes"`
	Edges []any `json:"edges"`
}

func readAndValidateSchemaFile(c *gin.Context, fieldName string) (schemaPayload, error) {
	fileHeader, err := c.FormFile(fieldName)
	if err != nil {
		return schemaPayload{}, err
	}

	file, err := fileHeader.Open()
	if err != nil {
		return schemaPayload{}, err
	}
	defer file.Close()

	content, err := io.ReadAll(file)
	if err != nil {
		return schemaPayload{}, err
	}

	var parsed schemaPayload
	if err := json.Unmarshal(content, &parsed); err != nil {
		return schemaPayload{}, err
	}

	return parsed, nil
}

func SchemaToCode(c *gin.Context) {
	if _, err := readAndValidateSchemaFile(c, "trainingSchema"); err != nil {
		c.String(http.StatusBadRequest, "model caused errors")
		return
	}

	if _, err := readAndValidateSchemaFile(c, "modelSchema"); err != nil {
		c.String(http.StatusBadRequest, "model caused errors")
		return
	}

	c.String(http.StatusOK, "model upload successfull")
}
