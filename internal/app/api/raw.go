package api

import (
	"errors"
	"net/http"
	"path"
	"strings"

	"github.com/floffah/catena/internal/pkg/gitstore"
	"github.com/gin-gonic/gin"
)

var rawImageTypes = map[string]string{
	".avif": "image/avif",
	".bmp":  "image/bmp",
	".gif":  "image/gif",
	".ico":  "image/x-icon",
	".jpeg": "image/jpeg",
	".jpg":  "image/jpeg",
	".png":  "image/png",
	".svg":  "image/svg+xml",
	".webp": "image/webp",
}

func (s *Server) serveRawImage(c *gin.Context) {
	c.Header("Cache-Control", "private, no-store")
	c.Header("Cross-Origin-Resource-Policy", "same-origin")
	c.Header("Content-Security-Policy", "sandbox; default-src 'none'; style-src 'unsafe-inline'")
	c.Header("X-Content-Type-Options", "nosniff")

	filePath := strings.TrimSpace(c.Query("path"))
	contentType := rawImageTypes[strings.ToLower(path.Ext(filePath))]
	if contentType == "" {
		c.Status(http.StatusNotFound)
		return
	}

	repository, accessErr := s.getAccessibleRepository(c, c.Param("owner"), c.Param("repository"))
	if accessErr != nil {
		if accessErr.Status == http.StatusInternalServerError {
			c.Status(accessErr.Status)
		} else {
			c.Status(http.StatusNotFound)
		}
		return
	}

	content, err := s.git.GetFile(c, repository, strings.TrimSpace(c.Query("ref")), filePath)
	switch {
	case err == nil:
		c.Data(http.StatusOK, contentType, content)
	case errors.Is(err, gitstore.ErrFileNotFound), errors.Is(err, gitstore.ErrFileTooLarge),
		errors.Is(err, gitstore.ErrInvalidPath), errors.Is(err, gitstore.ErrInvalidRef):
		c.Status(http.StatusNotFound)
	default:
		c.Status(http.StatusInternalServerError)
	}
}
